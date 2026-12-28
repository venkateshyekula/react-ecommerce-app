import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Loader from "../../components/common/Loader";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";
import AdminTableActions from "../../components/admin/AdminTableActions";
import AdminTablePagination from "../../components/admin/AdminTablePagination";
import { useAdminTablePagination } from "../../hooks/useAdminTablePagination";
import { useToast } from "../../context/useToast";
import {
  adminProductService,
  type ProductPayload,
} from "../../services/adminProductService";
import { productService } from "../../services/productService";
import type { Product, ProductCategory } from "../../types/product";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/adminPortal.css";

const categories: ProductCategory[] = [
  "Electronics",
  "Clothing",
  "Books",
  "Footwear",
  "Accessories",
];

const categoryOptions = categories.map((category) => ({
  value: category,
  label: category,
}));

interface ProductFormValues {
  name: string;
  description: string;
  category: ProductCategory;
  brand: string;
  sellerId: string;
  sellerName: string;
  price: string;
  rating: string;
  image: string;
  stock: string;
  discount: string;
  specifications: string;
}

type ProductDetailsPayload = Omit<ProductPayload, "sellerId" | "sellerName">;

const initialFormValues: ProductFormValues = {
  name: "",
  description: "",
  category: "Electronics",
  brand: "",
  sellerId: "",
  sellerName: "",
  price: "",
  rating: "",
  image: "",
  stock: "",
  discount: "",
  specifications: '{\n  "Feature": "Value"\n}',
};

const AdminProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [formValues, setFormValues] =
    useState<ProductFormValues>(initialFormValues);
  const [editingProductId, setEditingProductId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");
  const { showToast } = useToast();

  const loadProducts = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const productList = await productService.getProducts();
      setProducts(productList);
    } catch {
      setErrorMessage(
        "Unable to load products. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void loadProducts();
  }, []);

  const filteredProducts = useMemo(() => {
    const query = searchText.trim().toLowerCase();

    if (!query) {
      return products;
    }

    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query)
    );
  }, [products, searchText]);

  const {
    currentPage,
    itemsPerPage,
    paginatedItems: paginatedProducts,
    setCurrentPage,
    setItemsPerPage,
  } = useAdminTablePagination({
    items: filteredProducts,
    defaultItemsPerPage: 10,
    resetDependencies: [searchText],
  });

  const handleChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = event.target;

    setFormValues((previousValues) => ({
      ...previousValues,
      [name]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const buildPayload = (): ProductDetailsPayload | null => {
    try {
      const specifications = JSON.parse(formValues.specifications) as Record<
        string,
        string
      >;

      return {
        name: formValues.name.trim(),
        description: formValues.description.trim(),
        category: formValues.category,
        brand: formValues.brand.trim(),
        price: Number(formValues.price),
        rating: Number(formValues.rating),
        image: formValues.image.trim(),
        stock: Number(formValues.stock),
        discount: Number(formValues.discount),
        specifications,
      };
    } catch {
      setErrorMessage("Specifications must be valid JSON.");
      return null;
    }
  };

  const validatePayload = (payload: ProductDetailsPayload): boolean => {
    if (
      !payload.name ||
      !payload.description ||
      !payload.brand ||
      !payload.image
    ) {
      setErrorMessage("Name, description, brand, and image are required.");
      return false;
    }

    if (Number.isNaN(payload.price) || payload.price <= 0) {
      setErrorMessage("Price must be greater than 0.");
      return false;
    }

    if (
      Number.isNaN(payload.rating) ||
      payload.rating < 0 ||
      payload.rating > 5
    ) {
      setErrorMessage("Rating must be between 0 and 5.");
      return false;
    }

    if (Number.isNaN(payload.stock) || payload.stock < 0) {
      setErrorMessage("Stock cannot be negative.");
      return false;
    }

    if (Number.isNaN(payload.discount) || payload.discount < 0) {
      setErrorMessage("Discount cannot be negative.");
      return false;
    }

    if (
      !editingProductId &&
      (!formValues.sellerId.trim() || !formValues.sellerName.trim())
    ) {
      setErrorMessage("Seller ID and seller name are required.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    const payload = buildPayload();

    if (!payload || !validatePayload(payload)) {
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (editingProductId) {
        const updatedProduct = await adminProductService.updateProduct(
          editingProductId,
          payload
        );

        setProducts((previousProducts) =>
          previousProducts.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product
          )
        );

        setSuccessMessage("Product updated successfully.");
      } else {
        const createdProduct = await adminProductService.createProduct({
          ...payload,
          sellerId: formValues.sellerId.trim(),
          sellerName: formValues.sellerName.trim(),
        });
        setProducts((previousProducts) => [
          createdProduct,
          ...previousProducts,
        ]);
        setSuccessMessage("Product added successfully.");
      }

      setFormValues(initialFormValues);
      setEditingProductId("");
    } catch {
      setErrorMessage("Unable to save product. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (product: Product): void => {
    setEditingProductId(product.id);

    setFormValues({
      name: product.name,
      description: product.description,
      category: product.category,
      brand: product.brand,
      sellerId: product.sellerId,
      sellerName: product.sellerName,
      price: String(product.price),
      rating: String(product.rating),
      image: product.image,
      stock: String(product.stock),
      discount: String(product.discount),
      specifications: JSON.stringify(product.specifications, null, 2),
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (productId: string): Promise<void> => {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await adminProductService.deleteProduct(productId);

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product.id !== productId)
      );

      showToast(
        "Product deleted",
        "Product was deleted successfully.",
        "success"
      );
    } catch {
      showToast("Unable to delete product", "Please try again.", "danger");
    }
  };

  const handleCancelEdit = (): void => {
    setEditingProductId("");
    setFormValues(initialFormValues);
    setErrorMessage("");
    setSuccessMessage("");
  };

  if (isLoading) {
    return <Loader message="Loading product management..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">Product Management</h1>
          <p className="myn-seller-subtitle">
            Add, update, delete, and manage product inventory.
          </p>
        </div>

        <button
          type="button"
          className="myn-seller-btn-outline"
          onClick={() => void loadProducts()}
        >
          <i className="bi bi-arrow-repeat" aria-hidden="true" />
          Refresh
        </button>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="myn-admin-alert-success" role="status">
          {successMessage}
        </div>
      ) : null}

      <section className="myn-seller-panel" style={{ marginBottom: 18 }}>
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">
            {editingProductId ? "Edit Product" : "Add Product"}
          </h2>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="myn-admin-form-grid">
            <div className="myn-admin-field myn-admin-col-2">
              <label className="myn-admin-label">Product Name</label>
              <input
                name="name"
                className="myn-admin-input"
                value={formValues.name}
                onChange={handleChange}
                placeholder="Enter product name"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Category</label>
              <ResponsiveDropdown
                value={formValues.category}
                options={categoryOptions}
                onChange={(nextValue) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    category: nextValue as ProductCategory,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                ariaLabel="Product category"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Brand</label>
              <input
                name="brand"
                className="myn-admin-input"
                value={formValues.brand}
                onChange={handleChange}
                placeholder="Brand name"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label" htmlFor="admin-product-seller-id">
                Seller ID
              </label>
              <input
                id="admin-product-seller-id"
                name="sellerId"
                className="myn-admin-input"
                value={formValues.sellerId}
                onChange={handleChange}
                readOnly={Boolean(editingProductId)}
                placeholder="Enter seller ID"
              />
            </div>

            <div className="myn-admin-field">
              <label
                className="myn-admin-label"
                htmlFor="admin-product-seller-name"
              >
                Seller Name
              </label>
              <input
                id="admin-product-seller-name"
                name="sellerName"
                className="myn-admin-input"
                value={formValues.sellerName}
                onChange={handleChange}
                readOnly={Boolean(editingProductId)}
                placeholder="Enter seller name"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Price</label>
              <input
                name="price"
                type="number"
                className="myn-admin-input"
                value={formValues.price}
                onChange={handleChange}
                placeholder="0"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Rating</label>
              <input
                name="rating"
                type="number"
                step="0.1"
                className="myn-admin-input"
                value={formValues.rating}
                onChange={handleChange}
                placeholder="4.5"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Stock</label>
              <input
                name="stock"
                type="number"
                className="myn-admin-input"
                value={formValues.stock}
                onChange={handleChange}
                placeholder="0"
              />
            </div>

            <div className="myn-admin-field">
              <label className="myn-admin-label">Discount %</label>
              <input
                name="discount"
                type="number"
                className="myn-admin-input"
                value={formValues.discount}
                onChange={handleChange}
                placeholder="0"
              />
            </div>

            <div className="myn-admin-field myn-admin-col-4">
              <label className="myn-admin-label">Image URL</label>
              <input
                name="image"
                className="myn-admin-input"
                value={formValues.image}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>

            <div className="myn-admin-field myn-admin-col-4">
              <label className="myn-admin-label">Description</label>
              <textarea
                name="description"
                className="myn-admin-textarea"
                rows={3}
                value={formValues.description}
                onChange={handleChange}
                placeholder="Describe this product"
              />
            </div>

            <div className="myn-admin-field myn-admin-col-4">
              <label className="myn-admin-label">Specifications JSON</label>
              <textarea
                name="specifications"
                className="myn-admin-textarea myn-admin-code-area"
                rows={5}
                value={formValues.specifications}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="myn-admin-form-actions">
            <button
              type="submit"
              className="myn-seller-btn-primary"
              disabled={isSaving}
            >
              {isSaving ? (
                <>
                  <span className="spinner-border spinner-border-sm" />
                  Saving...
                </>
              ) : editingProductId ? (
                "Update Product"
              ) : (
                "Add Product"
              )}
            </button>

            {editingProductId ? (
              <button
                type="button"
                className="myn-seller-btn-outline"
                onClick={handleCancelEdit}
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="myn-seller-panel">
        <div className="myn-admin-panel-head">
          <h2 className="myn-admin-panel-title">Products</h2>

          <input
            className="myn-admin-input myn-admin-search"
            placeholder="Search products..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />
        </div>

        <div className="myn-seller-table-wrap">
          <table className="myn-seller-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Brand</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {paginatedProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="myn-admin-product-cell">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="myn-admin-thumb"
                      />
                      <div>
                        <p className="myn-seller-cell-title">{product.name}</p>
                        <p className="myn-seller-cell-meta">
                          Rating: {product.rating}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td>{product.category}</td>
                  <td>{product.brand}</td>
                  <td>
                    <strong>{formatCurrency(product.price)}</strong>
                  </td>
                  <td>
                    <span
                      className={`myn-seller-pill ${
                        product.stock <= 0
                          ? "is-danger"
                          : product.stock < 10
                            ? "is-warning"
                            : "is-success"
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>

                  <td>
                    <AdminTableActions
                      itemName={`product ${product.name}`}
                      showToggle={false}
                      isLoading={editingProductId === product.id}
                      onEdit={() => handleEdit(product)}
                      onDelete={() => void handleDelete(product.id)}
                    />
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">No products found.</p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <AdminTablePagination
          totalItems={filteredProducts.length}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
          itemLabel="products"
        />
      </section>
    </div>
  );
};

export default AdminProductsPage;