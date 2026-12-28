import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EmptyState from "../components/common/EmptyState";
import Loader from "../components/common/Loader";
import { invoiceService } from "../services/invoiceService";
import type { Invoice } from "../types/invoice";
import { buildGstInvoiceSummary } from "../utils/gstInvoiceUtils";
import { getInvoiceSellerName } from "../utils/invoiceUtils";
import { downloadInvoicePdf } from "../utils/invoicePdfUtils";
import { formatCurrency } from "../utils/currencyFormatter";
import "../styles/accountBenefits.css";

type LegacyInvoice = Invoice &
  Partial<{
    subtotalAmount: number;
    discountAmount: number;
    couponDiscountAmount: number;
    deliveryFee: number;
    rewardDiscountAmount: number;
    walletAmountUsed: number;
    totalAmount: number;
    payableAmount: number;
  }>;

const SHOP_EASE_SUPPLIER = {
  name: "ShopEase Marketplace Private Limited",
  address:
    "ShopEase Fulfilment Hub, Vijayawada, Andhra Pradesh - 520010, India",
  gstin: "37SHOP1234E1Z5",
  pan: "SHOP1234E",
  state: "ANDHRA PRADESH",
};

const InvoicePage = () => {
  const { orderId } = useParams<{ orderId: string }>();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const loadInvoice = useCallback(async (): Promise<void> => {
    if (!orderId) {
      setInvoice(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const data = await invoiceService.getInvoiceByOrderId(orderId);
      setInvoice(data);
    } catch {
      setErrorMessage(
        "Unable to load invoice. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    void loadInvoice();
  }, [loadInvoice]);

  const normalizedInvoice = useMemo((): Invoice | null => {
    if (!invoice) {
      return null;
    }

    const legacyInvoice = invoice as LegacyInvoice;

    const itemSubtotalAmount = invoice.items.reduce(
      (total, item) => total + item.subtotal,
      0
    );

    const paymentBreakup = invoice.paymentBreakup ?? {
      subtotalAmount: legacyInvoice.subtotalAmount ?? itemSubtotalAmount,
      couponDiscountAmount:
        legacyInvoice.couponDiscountAmount ?? legacyInvoice.discountAmount ?? 0,
      deliveryFee: legacyInvoice.deliveryFee ?? 0,
      rewardDiscountAmount: legacyInvoice.rewardDiscountAmount ?? 0,
      walletAmountUsed: legacyInvoice.walletAmountUsed ?? 0,
      totalAmount: legacyInvoice.totalAmount ?? itemSubtotalAmount,
      payableAmount:
        legacyInvoice.payableAmount ??
        Math.max(
          0,
          (legacyInvoice.totalAmount ?? itemSubtotalAmount) -
            (legacyInvoice.walletAmountUsed ?? 0)
        ),
    };

    return {
      ...invoice,
      shippingAddress: invoice.shippingAddress ?? invoice.billingAddress,
      paymentBreakup,
    };
  }, [invoice]);

  const gstSummary = useMemo(() => {
    if (!normalizedInvoice || !normalizedInvoice.shippingAddress) {
      return null;
    }

    return buildGstInvoiceSummary(normalizedInvoice, {
      supplierState: SHOP_EASE_SUPPLIER.state,
      placeOfSupply: normalizedInvoice.shippingAddress.state,
      defaultGstRate: 5,
      isTaxInclusive: true,
    });
  }, [normalizedInvoice]);

  const handlePrint = (): void => {
    window.print();
  };

  const handleDownloadPdf = (): void => {
    if (!normalizedInvoice || !gstSummary) {
      return;
    }

    downloadInvoicePdf({
      invoice: normalizedInvoice,
      gstSummary,
      supplier: {
        supplierName: SHOP_EASE_SUPPLIER.name,
        supplierAddress: SHOP_EASE_SUPPLIER.address,
        supplierGstin: SHOP_EASE_SUPPLIER.gstin,
        supplierPan: SHOP_EASE_SUPPLIER.pan,
        supplierState: SHOP_EASE_SUPPLIER.state,
      },
    });
  };

  if (isLoading) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <Loader message="Loading invoice..." />
        </div>
      </main>
    );
  }

  if (errorMessage) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <div className="myn-alert-error" role="alert">
            {errorMessage}
          </div>
          <Link to="/orders" className="myn-btn-primary">
            Back to Orders
          </Link>
        </div>
      </main>
    );
  }

  if (!normalizedInvoice || !normalizedInvoice.shippingAddress || !gstSummary) {
    return (
      <main className="myn-page">
        <div className="myn-container">
          <EmptyState
            title="Invoice Not Found"
            message={`We couldn't find any invoice linked to order ID: ${
              orderId ?? "-"
            }`}
          />
          <div className="myn-mt-20">
            <Link to="/orders" className="myn-btn-primary">
              Back to Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const sellerName = getInvoiceSellerName(normalizedInvoice.items);

  return (
    <main className="myn-page">
      <div className="myn-container">
        <header className="myn-page-header invoice-no-print">
          <div>
            <h1 className="myn-page-title">Tax Invoice</h1>
            <p className="myn-page-subtitle">
              Invoice for order {normalizedInvoice.orderId}
            </p>
          </div>

          <div className="myn-header-actions">
            <Link to="/orders" className="myn-btn-outline">
              <i className="bi bi-arrow-left" aria-hidden="true" />
              Back
            </Link>

            <button
              type="button"
              className="myn-btn-success-outline"
              onClick={handleDownloadPdf}
            >
              <i className="bi bi-file-earmark-pdf" aria-hidden="true" />
              PDF
            </button>

            <button
              type="button"
              className="myn-btn-primary"
              onClick={handlePrint}
            >
              <i className="bi bi-printer" aria-hidden="true" />
              Print
            </button>
          </div>
        </header>

        <article className="myn-inv-doc">
          <div className="myn-inv-head">
            <div>
              <h2>Tax Invoice</h2>
              <p>ShopEase Marketplace Order Invoice</p>
            </div>

            <div className="myn-inv-brand">
              <strong>ShopEase</strong>
              <span>Purchase made on ShopEase</span>
            </div>
          </div>

          <div className="myn-inv-meta-grid">
            <div>
              <span>Invoice Number</span>
              <strong>{normalizedInvoice.invoiceNumber}</strong>
            </div>

            <div>
              <span>Invoice Date</span>
              <strong>
                {new Date(normalizedInvoice.invoiceDate).toLocaleDateString(
                  "en-IN"
                )}
              </strong>
            </div>

            <div>
              <span>Packet ID</span>
              <strong>{normalizedInvoice.orderDbId}</strong>
            </div>

            <div>
              <span>Order Number</span>
              <strong>{normalizedInvoice.orderId}</strong>
            </div>

            <div>
              <span>Nature of Transaction</span>
              <strong>
                {gstSummary.supplyType === "INTRA_STATE"
                  ? "Intra-State"
                  : "Inter-State"}
              </strong>
            </div>

            <div>
              <span>Nature of Supply</span>
              <strong>Goods</strong>
            </div>

            <div>
              <span>Place of Supply</span>
              <strong>{gstSummary.placeOfSupply}</strong>
            </div>

            <div>
              <span>Reverse Charge</span>
              <strong>{gstSummary.reverseCharge}</strong>
            </div>
          </div>

          <div className="myn-inv-party-grid">
            <div>
              <h6>Bill to / Ship to</h6>
              <p>
                <strong>{normalizedInvoice.userName}</strong>
                <br />
                {normalizedInvoice.shippingAddress.addressLine}
                <br />
                {normalizedInvoice.shippingAddress.city} -{" "}
                {normalizedInvoice.shippingAddress.pincode}
                <br />
                {normalizedInvoice.shippingAddress.state}, India
                <br />
                Customer Type: Unregistered
              </p>
            </div>

            <div>
              <h6>Bill From</h6>
              <p>
                <strong>{SHOP_EASE_SUPPLIER.name}</strong>
                <br />
                {SHOP_EASE_SUPPLIER.address}
                <br />
                GSTIN Number: {SHOP_EASE_SUPPLIER.gstin}
                <br />
                PAN: {SHOP_EASE_SUPPLIER.pan}
              </p>
            </div>

            <div>
              <h6>Ship From</h6>
              <p>
                <strong>{SHOP_EASE_SUPPLIER.name}</strong>
                <br />
                {SHOP_EASE_SUPPLIER.address}
              </p>
            </div>
          </div>

          <div className="myn-inv-table-wrap">
            <table className="myn-inv-table">
              <thead>
                <tr>
                  <th>Particulars</th>
                  <th>HSN/SAC</th>
                  <th className="is-num">Qty</th>
                  <th className="is-num">Unit</th>
                  <th className="is-num">Gross Amount</th>
                  <th className="is-num">Discount</th>
                  <th className="is-num">Taxable Amount</th>
                  <th className="is-num">Total Amount</th>
                </tr>
              </thead>

              <tbody>
                {gstSummary.lines.map((line) => (
                  <tr key={line.id}>
                    <td>
                      <strong>{line.description}</strong>
                      <div className="myn-inv-table-sub">
                        GST Rate: {line.gstRate}% · HSN/SAC: {line.hsnCode}
                      </div>
                    </td>
                    <td>{line.hsnCode}</td>
                    <td className="is-num">{line.quantity}</td>
                    <td className="is-num">{line.unit}</td>
                    <td className="is-num">
                      {formatCurrency(line.grossAmount)}
                    </td>
                    <td className="is-num">
                      {formatCurrency(line.discountAmount)}
                    </td>
                    <td className="is-num">
                      {formatCurrency(line.taxableAmount)}
                    </td>
                    <td className="is-num">
                      <strong>{formatCurrency(line.totalAmount)}</strong>
                    </td>
                  </tr>
                ))}

                <tr className="myn-inv-total-row">
                  <td colSpan={4}>TOTAL</td>
                  <td className="is-num">
                    {formatCurrency(gstSummary.grossTotal)}
                  </td>
                  <td className="is-num">
                    {formatCurrency(gstSummary.discountTotal)}
                  </td>
                  <td className="is-num">
                    {formatCurrency(gstSummary.taxableTotal)}
                  </td>
                  <td className="is-num">
                    {formatCurrency(gstSummary.totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="myn-inv-bottom-grid">
            <div className="myn-inv-declaration">
              <h6>Declaration</h6>
              <p>
                The goods sold as part of this shipment are intended for
                end-user consumption and are not for retail sale.
              </p>
              <p>
                If you have any questions, please contact ShopEase customer care
                from the Help Center.
              </p>
            </div>

            <div className="myn-inv-summary">
              <div className="myn-inv-summary-row">
                <span>Gross Amount</span>
                <strong>{formatCurrency(gstSummary.grossTotal)}</strong>
              </div>
              <div className="myn-inv-summary-row">
                <span>Discount</span>
                <strong className="is-credit">
                  - {formatCurrency(gstSummary.discountTotal)}
                </strong>
              </div>
              <div className="myn-inv-summary-row">
                <span>Other Charges</span>
                <strong>{formatCurrency(gstSummary.otherChargesTotal)}</strong>
              </div>
              <div className="myn-inv-summary-row">
                <span>Taxable Amount</span>
                <strong>{formatCurrency(gstSummary.taxableTotal)}</strong>
              </div>
              <div className="myn-inv-summary-row">
                <span>Wallet Used</span>
                <strong className="is-credit">
                  - {formatCurrency(gstSummary.walletAmountUsed)}
                </strong>
              </div>
              <div className="myn-inv-grand-total">
                <span>Total Amount</span>
                <strong>{formatCurrency(gstSummary.payableAmount)}</strong>
              </div>
            </div>
          </div>

          <div className="myn-inv-gst">
            <div className="myn-inv-gst-head">
              <div>
                <h6>GST Details</h6>
                <p>
                  GST calculation is based on place of supply and supplier
                  state.
                </p>
              </div>

              <span
                className={`myn-pill ${
                  gstSummary.supplyType === "INTRA_STATE"
                    ? "is-info"
                    : "is-pink"
                }`}
              >
                {gstSummary.supplyType === "INTRA_STATE"
                  ? "Intra-State Supply"
                  : "Inter-State Supply"}
              </span>
            </div>

            <div className="myn-inv-gst-grid">
              <div>
                <span>Supplier GSTIN</span>
                <strong>{SHOP_EASE_SUPPLIER.gstin}</strong>
              </div>
              <div>
                <span>Supplier State</span>
                <strong>{SHOP_EASE_SUPPLIER.state}</strong>
              </div>
              <div>
                <span>Place of Supply</span>
                <strong>{gstSummary.placeOfSupply}</strong>
              </div>
              <div>
                <span>Reverse Charge</span>
                <strong>{gstSummary.reverseCharge}</strong>
              </div>
              <div>
                <span>Taxable Amount</span>
                <strong>{formatCurrency(gstSummary.taxableTotal)}</strong>
              </div>
              <div>
                <span>CGST</span>
                <strong>{formatCurrency(gstSummary.cgstTotal)}</strong>
              </div>
              <div>
                <span>SGST / UGST</span>
                <strong>{formatCurrency(gstSummary.sgstTotal)}</strong>
              </div>
              <div>
                <span>IGST</span>
                <strong>{formatCurrency(gstSummary.igstTotal)}</strong>
              </div>
              <div>
                <span>Cess</span>
                <strong>{formatCurrency(gstSummary.cessTotal)}</strong>
              </div>
              <div>
                <span>Total Tax</span>
                <strong>
                  {formatCurrency(
                    gstSummary.cgstTotal +
                      gstSummary.sgstTotal +
                      gstSummary.igstTotal +
                      gstSummary.cessTotal
                  )}
                </strong>
              </div>
            </div>

            <p className="myn-inv-gst-note">
              For intra-state supply, GST is split equally as CGST and
              SGST/UGST. For inter-state supply, GST is charged as IGST.
            </p>
          </div>

          <div className="myn-inv-signatures">
            <div className="myn-inv-signature">
              <strong>For {SHOP_EASE_SUPPLIER.name}</strong>
              <span className="myn-inv-signature-line" aria-hidden="true" />
              <span>Authorized Signatory</span>
            </div>
            <div className="myn-inv-signature">
              <strong>For {sellerName}</strong>
              <span className="myn-inv-signature-line" aria-hidden="true" />
              <span>Seller Authorized Signatory</span>
            </div>
          </div>

          <div className="myn-inv-footnote">
            This is a computer-generated invoice and does not require a physical
            signature.
          </div>
        </article>
      </div>
    </main>
  );
};

export default InvoicePage;