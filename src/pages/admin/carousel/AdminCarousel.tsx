import { useForm, type FieldValues } from "react-hook-form"
import { useState } from "react"
import UseModal from "../../../hooks/UseModal"
import UseDeleteModal from "../../../hooks/UseDeleteModal"
import type { CarouselItem } from "../../../types/types"
import useCarousel from "../../../hooks/useCarousel"

function AdminCarousel() {
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm()
  const { carousel, loading, error, addCarousel, updateCarousel, deleteCarousel } = useCarousel()
  const [isOpen, setIsOpen] = useState(false)
  const [deleteModalOpen, setDeleteModalOpen] = useState(false)
  const [editingCarousel, setEditingCarousel] = useState<CarouselItem | null>(null)
  const [carouselToDelete, setCarouselToDelete] = useState<CarouselItem | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const API_ORIGIN = import.meta.env.VITE_API_ORIGIN

  const onSubmit = async (data: FieldValues) => {
    try {
      setSubmitError(null)
      const formData = new FormData()

      // REQUIRED FIELDS
      formData.append("title1", data.title1)
      formData.append("title2", data.title2)

      // OPTIONAL FIELD
      if (data.description) {
        formData.append("description", data.description)
      }

      // IMAGE (FILE) - required for create, optional for update
      if (data.imageFile && data.imageFile[0]) {
        formData.append("img", data.imageFile[0])
      }

      if (editingCarousel) {
        await updateCarousel(editingCarousel.id, formData)
      } else {
        await addCarousel(formData)
      }

      setIsOpen(false)
      reset()
      setEditingCarousel(null)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Failed to save carousel slide"
      setSubmitError(errorMessage)
      console.error("Submit error:", error)
    }
  }

  const handleEdit = (carouselItem: CarouselItem) => {
    setEditingCarousel(carouselItem)
    setValue("title1", carouselItem.title1)
    setValue("title2", carouselItem.title2)
    setValue("description", carouselItem.description || carouselItem.description || "")
    setIsOpen(true)
  }

  const handleDeleteClick = (carouselItem: CarouselItem) => {
    setCarouselToDelete(carouselItem)
    setDeleteModalOpen(true)
  }

  const confirmDelete = async () => {
    try {
      if (carouselToDelete) {
        await deleteCarousel(carouselToDelete.id)
      }
      setDeleteModalOpen(false)
      setCarouselToDelete(null)
    } catch (error) {
      console.error("Delete error:", error)
    }
  }

  const handleAddNew = () => {
    setEditingCarousel(null)
    reset()
    setSubmitError(null)
    setIsOpen(true)
  }

  const handleCloseModal = () => {
    setIsOpen(false)
    setEditingCarousel(null)
    reset()
    setSubmitError(null)
  }

  if (loading) {
    return (
      <div className="admin-carousel">
        <div className="loading-state">
          <div className="dash-loading-spinner"></div>
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-carousel">
      <div className="admin-carousel-header">
        <div className="header-content">
          <h1>Carousel Management</h1>
          {error && <p className="error-message">{error}</p>}
        </div>
        <button onClick={handleAddNew} className="add-product-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 5v14m-7-7h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span>Create Slide</span>
        </button>
        <div className="divider"></div>
      </div>

      <div className="admin-carousel-body">
        {carousel.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🖼️</div>
            <h3>No carousel slides yet</h3>
            <p>Create engaging slides for your homepage carousel</p>
            <button onClick={handleAddNew} className="empty-action-btn">
              + Create First Slide
            </button>
          </div>
        ) : (
          <div className="carousel-grid">
            {carousel.map((item) => (
              <div key={item.id} className="carousel-card">
                <div className="carousel-image">
                  <img src={`${API_ORIGIN}${item.img}`} alt={item.title1} />
                  <div className="carousel-overlay">
                    <span className="slide-badge">Slide Preview</span>
                  </div>
                </div>

                <div className="carousel-content">
                  <div className="carousel-text">
                    <h3 className="carousel-title1">{item.title1}</h3>
                    <h4 className="carousel-title2">{item.title2}</h4>
                    <p className="carousel-description">
                      {item.description || item.description || "No description"}
                    </p>
                  </div>

                  <div className="carousel-actions">
                    <button
                      className="action-btn edit-btn"
                      onClick={() => handleEdit(item)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" />
                        <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      Edit
                    </button>
                    <button
                      className="action-btn delete-btn"
                      onClick={() => handleDeleteClick(item)}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2" />
                      </svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <UseModal
          isOpen={isOpen}
          onClose={handleCloseModal}
          title={editingCarousel ? "Update Carousel Slide" : "Create New Slide"}
          size="lg"
        >
          <div className="modal-content-custom">
            {submitError && (
              <div className="error-message">
                {submitError}
              </div>
            )}
            <form onSubmit={handleSubmit(onSubmit)} className="carousel-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="title1">Main Title *</label>
                  <input
                    type="text"
                    id="title1"
                    placeholder="Enter main title"
                    {...register("title1", { required: "Main title is required" })}
                  />
                  {errors.title1 && (
                    <span className="error">{errors.title1.message as string}</span>
                  )}
                </div>
                <div className="form-group">
                  <label htmlFor="title2">Subtitle *</label>
                  <input
                    type="text"
                    id="title2"
                    placeholder="Enter subtitle"
                    {...register("title2", { required: "Subtitle is required" })}
                  />
                  {errors.title2 && (
                    <span className="error">{errors.title2.message as string}</span>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  rows={3}
                  placeholder="Enter slide description"
                  {...register("description")}
                />
              </div>

              <div className="form-group">
                <label htmlFor="imageFile">
                  Carousel Image {!editingCarousel && "*"}
                </label>
                <input
                  type="file"
                  id="imageFile"
                  accept="image/jpeg,image/png,image/webp"
                  {...register("imageFile", {
                    required: !editingCarousel ? "Image is required for new slides" : false,
                  })}
                />
                {errors.imageFile && (
                  <span className="error">{errors.imageFile.message as string}</span>
                )}
                <small>Accepted formats: JPEG, PNG, WebP (max size: 5MB)</small>
              </div>

              {editingCarousel && (
                <div className="image-preview">
                  <label>Current Image</label>
                  <div className="preview-container">
                    <img src={`${API_ORIGIN}${editingCarousel.img}`} alt="Preview" />
                  </div>
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="cancel-btn" onClick={handleCloseModal}>
                  Cancel
                </button>
                <button type="submit" className="submit-btn">
                  {editingCarousel ? "Update Slide" : "Create Slide"}
                </button>
              </div>
            </form>
          </div>
        </UseModal>

        <UseDeleteModal
          isOpen={deleteModalOpen}
          onClose={() => setDeleteModalOpen(false)}
          onConfirm={confirmDelete}
          title="Delete Carousel Slide"
          message={carouselToDelete ? `Are you sure you want to delete the slide "${carouselToDelete.title1}"? This action cannot be undone.` : "Are you sure you want to delete this slide?"}
        />
      </div>
    </div>
  )
}

export default AdminCarousel