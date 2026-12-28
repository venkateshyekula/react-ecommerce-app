import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Loader from "../../components/common/Loader";
import { useAuth } from "../../context/useAuth";
import {
  sellerService,
  type SellerProductPayload,
} from "../../services/sellerService";
import type { Product, ProductCategory } from "../../types/product";
import { formatCurrency } from "../../utils/currencyFormatter";
import "../../styles/sellerPortal.css";
import ResponsiveDropdown from "../../components/common/ResponsiveDropdown";

const categories: ProductCategory[] = [
  "Electronics",
  "Clothing",
  "Books",
  "Footwear",
  "Accessories",
];

interface ProductFormValues {
  name: string;
  description: string;
  category: ProductCategory;
  brand: string;
  price: string;
  rating: string;
  image: string;
  stock: string;
  discount: string;
  specifications: string;
}

const initialFormValues: ProductFormValues = {
  name: "",
  description: "",
  category: "Electronics",
  brand: "",
  price: "",
  rating: "",
  image: "",
  stock: "",
  discount: "",
  specifications: '{\n  "Feature": "Value"\n}',
};

const SellerProductsPage = () => {
  const { currentUser } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [formValues, setFormValues] =
    useState<ProductFormValues>(initialFormValues);
  const [editingProductId, setEditingProductId] = useState<string>("");
  const [searchText, setSearchText] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [successMessage, setSuccessMessage] = useState<string>("");

  const loadProducts = useCallback(async (): Promise<void> => {
    if (!currentUser) {
      return;
    }

    try {
      setIsLoading(true);
      setErrorMessage("");

      const productList = await sellerService.getSellerProducts(currentUser.id);
      setProducts(productList);
    } catch {
      setErrorMessage(
        "Unable to load seller products. Please make sure JSON Server is running."
      );
    } finally {
      setIsLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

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

  const handleChange = (
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ): void => {
    const { name, value } = event.target;
    const fieldName = name as keyof ProductFormValues;

    setFormValues((previousValues) => ({
      ...previousValues,
      [fieldName]: value,
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const buildPayload = (): SellerProductPayload | null => {
    try {
      const specifications = JSON.parse(
        formValues.specifications
      ) as Record<string, string>;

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

  const validatePayload = (payload: SellerProductPayload): boolean => {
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

    return true;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ): Promise<void> => {
    event.preventDefault();

    if (!currentUser) {
      setErrorMessage("Seller user is not available.");
      return;
    }

    const payload = buildPayload();

    if (!payload || !validatePayload(payload)) {
      return;
    }

    try {
      setIsSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      if (editingProductId) {
        const updatedProduct = await sellerService.updateSellerProduct(
          editingProductId,
          currentUser.id,
          payload
        );

        setProducts((previousProducts) =>
          previousProducts.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product
          )
        );

        setSuccessMessage("Product updated successfully.");
      } else {
        const createdProduct = await sellerService.createSellerProduct(
          currentUser.id,
          currentUser.name,
          payload
        );

        setProducts((previousProducts) => [
          createdProduct,
          ...previousProducts,
        ]);

        setSuccessMessage("Product added successfully.");
      }

      setFormValues(initialFormValues);
      setEditingProductId("");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to save product. Please try again.";

      setErrorMessage(message);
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
    if (!currentUser) {
      return;
    }

    const shouldDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!shouldDelete) {
      return;
    }

    try {
      await sellerService.deleteSellerProduct(productId, currentUser.id);

      setProducts((previousProducts) =>
        previousProducts.filter((product) => product.id !== productId)
      );

      setSuccessMessage("Product deleted successfully.");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to delete product. Please try again.";

      setErrorMessage(message);
    }
  };

  const handleCancelEdit = (): void => {
    setEditingProductId("");
    setFormValues(initialFormValues);
    setErrorMessage("");
    setSuccessMessage("");
  };

  if (isLoading) {
    return <Loader message="Loading seller products..." />;
  }

  return (
    <div className="myn-seller-wrap">
      <header className="myn-seller-header">
        <div>
          <h1 className="myn-seller-title">My Products</h1>
          <p className="myn-seller-subtitle">
            Add, update, delete, and manage products owned by your seller
            account.
          </p>
        </div>
      </header>

      {errorMessage ? (
        <div className="myn-seller-alert" role="alert">
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div className="myn-seller-success" role="status">
          {successMessage}
        </div>
      ) : null}

      <section className="myn-seller-panel">
        <h2 className="myn-seller-panel-title">
          {editingProductId ? "Edit Product" : "Add Product"}
        </h2>

        <form onSubmit={(event) => void handleSubmit(event)}>
          <div className="myn-seller-form-grid">
            <div className="myn-seller-col-2">
              <label className="myn-seller-label" htmlFor="sp-name">
                Product Name
              </label>
              <input
                id="sp-name"
                name="name"
                className="myn-seller-input"
                value={formValues.name}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="myn-seller-label" htmlFor="sp-category">
                Category
              </label>
              <ResponsiveDropdown
                id="sp-category"
                label="Category"
                value={formValues.category}
                options={categories.map((category) => ({
                  value: category,
                  label: category,
                }))}
                onChange={(category) => {
                  setFormValues((previousValues) => ({
                    ...previousValues,
                    category,
                  }));
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
              />
            </div>

            <div>
              <label className="myn-seller-label" htmlFor="sp-brand">
                Brand
              </label>
              <input
                id="sp-brand"
                name="brand"
                className="myn-seller-input"
                value={formValues.brand}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="myn-seller-label" htmlFor="sp-price">
                Price
              </label>
              <input
                id="sp-price"
                name="price"
                type="number"
                className="myn-seller-input"
                value={formValues.price}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="myn-seller-label" htmlFor="sp-rating">
                Rating
              </label>
              <input
                id="sp-rating"
                name="rating"
                type="number"
                step="0.1"
                className="myn-seller-input"
                value={formValues.rating}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="myn-seller-label" htmlFor="sp-stock">
                Stock
              </label>
              <input
                id="sp-stock"
                name="stock"
                type="number"
                className="myn-seller-input"
                value={formValues.stock}
                onChange={handleChange}
              />
            </div>

            <div>
              <label className="myn-seller-label" htmlFor="sp-discount">
                Discount %
              </label>
              <input
                id="sp-discount"
                name="discount"
                type="number"
                className="myn-seller-input"
                value={formValues.discount}
                onChange={handleChange}
              />
            </div>

            <div className="myn-seller-col-4">
              <label className="myn-seller-label" htmlFor="sp-image">
                Image URL
              </label>
              <input
                id="sp-image"
                name="image"
                className="myn-seller-input"
                value={formValues.image}
                onChange={handleChange}
              />
            </div>

            <div className="myn-seller-col-4">
              <label className="myn-seller-label" htmlFor="sp-desc">
                Description
              </label>
              <textarea
                id="sp-desc"
                name="description"
                className="myn-seller-textarea"
                rows={3}
                value={formValues.description}
                onChange={handleChange}
              />
            </div>

            <div className="myn-seller-col-4">
              <label className="myn-seller-label" htmlFor="sp-specs">
                Specifications JSON
              </label>
              <textarea
                id="sp-specs"
                name="specifications"
                className="myn-seller-textarea myn-seller-code"
                rows={5}
                value={formValues.specifications}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="myn-seller-form-actions">
            <button
              type="submit"
              className="myn-seller-btn-primary"
              disabled={isSaving}
            >
              {isSaving
                ? "Saving..."
                : editingProductId
                  ? "Update Product"
                  : "Add Product"}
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
        <div className="myn-seller-toolbar">
          <h2 className="myn-seller-toolbar-title">
            Catalog ({filteredProducts.length})
          </h2>

          <input
            className="myn-seller-input myn-seller-search"
            placeholder="Search my products..."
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
              {filteredProducts.map((product) => (
                <tr key={product.id}>
                  <td>
                    <div className="myn-seller-product-cell">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="myn-seller-thumb"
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
                    <div className="myn-seller-row-actions">
                      <button
                        type="button"
                        className="myn-seller-btn-outline myn-seller-btn-sm"
                        onClick={() => handleEdit(product)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="myn-seller-btn-danger-outline"
                        onClick={() => void handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <p className="myn-seller-empty">
                      No seller products found.
                    </p>
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default SellerProductsPage;