import { useForm, type FieldValues } from "react-hook-form";
import useCategories from "../../../hooks/useCategories";
import { useState } from "react";
import UseModal from "../../../hooks/UseModal";
import useProducts from "../../../hooks/useProducts";
import type { Product } from "../../../types/types";
import UseDeleteModal from "../../../hooks/UseDeleteModal";

function AdminProduct() {
  const { products, addProduct, updateProduct, deleteProduct, loading } = useProducts();
  const { register, handleSubmit, formState: { errors }, reset, setValue, } = useForm();
  const { categories } = useCategories();
  const [isOpen, setIsOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [openDelete, setOpenDelete] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const API_ORIGIN = import.meta.env.VITE_API_ORIGIN;

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
  
    setValue("name", product.name);
    setValue("description", product.description);
    setValue("price", product.price);
    setValue("categoryId", product.category_id);
    setValue("weight", product.weight ?? "");
  
    setIsOpen(true);
  };

  const onSubmit = async (data: FieldValues) => {
    try {
      setSubmitError(null);
      const formData = new FormData();
    
      // REQUIRED FIELDS
      formData.append("name", data.name);
      formData.append("price", String(Number(data.price)));
      formData.append("description", data.description);
      formData.append("category_id", data.categoryId);
    
      // OPTIONAL FIELDS
      if (data.weight) {
        formData.append("weight", String(data.weight));
      }
    
      // IMAGE (FILE) - only append if new image selected
      if (data.imageFile && data.imageFile[0]) {
        formData.append("image", data.imageFile[0]);
      }
    
      if (editingProduct) {
        await updateProduct(editingProduct.id, formData);
      } else {
        await addProduct(formData);
      }
    
      setIsOpen(false);
      reset();
      setEditingProduct(null);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save product";
      setSubmitError(errorMessage);
      console.error("Submit error:", error);
    }
  };

  const handleCloseModal = () => {
    setIsOpen(false);
    setEditingProduct(null);
    reset();
    setSubmitError(null);
  };

  const handleDelete = async () => {
    try {
      if (productToDelete) {
        await deleteProduct(productToDelete.id);
      }
      setOpenDelete(false);
      setProductToDelete(null);
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  if (loading) {
    return (
      <div className="admin-carousel">
        <div className="loading-state">
          <div className="dash-loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-product">
      <div className="admin-product-header">
        <h1>Product Management</h1>
        <button
          onClick={() => {
            setEditingProduct(null);
            reset();
            setSubmitError(null);
            setIsOpen(true);
          }}
          className="add-product-btn"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>Create Product</span>
        </button>
        <div className="divider"></div>
      </div>

      <div className="admin-product-body">
        <div className="products-grid">
          {products.map((product) => (
            <div key={product.id} className="product-card">
              <div className="product-image">
                <img src={`${API_ORIGIN}${product.image}`} alt={product.name} />
                <div className="product-actions">
                  <button
                    className="action-btn edit"
                    onClick={() => handleEditClick(product)}
                  >
                    Edit
                  </button>
                  <button
                    className="action-btn delete"
                    onClick={() => {
                      setProductToDelete(product);
                      setOpenDelete(true);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <p className="product-description">{product.description}</p>
                <div className="product-meta">
                  <span className="rating">⭐ {product.rating || "N/A"}</span>
                  <span className="rating-count">({product.rating_count || 0} reviews)</span>
                  {product.weight && <span className="weight">{product.weight}</span>}
                </div>
              </div>
            </div>
          ))}
        </div>

        <UseModal
          isOpen={isOpen}
          onClose={handleCloseModal}
          title={editingProduct ? "Update Product" : "Create Product"}
          size="lg"
          showCloseButton={true}
        >
          <div className="modal-content-custom">
            {submitError && (
              <div className="error-message">
                {submitError}
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="product-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Product Name *</label>
                  <input
                    type="text"
                    id="name"
                    {...register("name", { required: "Product name is required" })}
                  />
                  {errors.name && (
                    <span className="error">{errors.name.message as string}</span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="price">Price ($) *</label>
                  <input
                    type="number"
                    id="price"
                    step="0.01"
                    {...register("price", { required: "Price is required" })}
                  />
                  {errors.price && (
                    <span className="error">{errors.price.message as string}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description *</label>
                <textarea
                  id="description"
                  rows={3}
                  {...register("description", { required: "Description is required" })}
                />
                {errors.description && (
                  <span className="error">{errors.description.message as string}</span>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="categoryId">Category *</label>
                  <select
                    id="categoryId"
                    {...register("categoryId", { required: "Category is required" })}
                  >
                    <option value="">Select a category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {errors.categoryId && (
                    <span className="error">{errors.categoryId.message as string}</span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="weight">Weight (g)</label>
                  <input type="text" id="weight" {...register("weight")} />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="imageFile">
                  Product Image {!editingProduct && "*"}
                </label>
                <input
                  type="file"
                  id="imageFile"
                  accept="image/jpeg,image/png,image/webp"
                  {...register("imageFile", {
                    required: !editingProduct ? "Product image is required for new products" : false,
                  })}
                />
                {errors.imageFile && (
                  <span className="error">{errors.imageFile.message as string}</span>
                )}
                <small>Accepted formats: JPEG, PNG, WebP</small>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingProduct ? "Update Product" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </UseModal>
        <UseDeleteModal
          key={productToDelete?.id}
          isOpen={openDelete}
          onClose={() => setOpenDelete(false)}
          onConfirm={handleDelete}
          title="Delete Product"
          message={`Are you sure you want to delete "${productToDelete?.name}"?`}
        />
      </div>
    </div>
  );
}

export default AdminProduct;