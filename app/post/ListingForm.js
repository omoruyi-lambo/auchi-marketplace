'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { logSupabaseError, supabase } from '@/lib/supabaseClient'
import { useAuth } from '@/components/AuthProvider'
import { X, Upload, ChevronDown } from 'lucide-react'

const MAX_PHOTO_BYTES = 5 * 1024 * 1024

function getOperationErrorMessage(error, fallback) {
  const message = typeof error?.message === 'string' ? error.message : ''

  if (message.toLowerCase() === 'failed to fetch') {
    return `${fallback} Check your internet connection and Supabase project URL (${message}).`
  }

  return message ? `${fallback} ${message}` : fallback
}

export default function ListingForm() {
  const router = useRouter()
  const { user, loading } = useAuth()
  const [categories, setCategories] = useState([])
  const [categoriesLoading, setCategoriesLoading] = useState(true)
  const [categoryError, setCategoryError] = useState('')
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    description: '',
    whatsapp_number: '',
    student_department: '',
  })
  const [photo, setPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false)

  useEffect(() => {
    const loadCategories = async () => {
      if (!supabase) {
        setCategoryError('Supabase is not configured. Check the environment variables and try again.')
        setCategoriesLoading(false)
        return
      }

      try {
        const { data, error: queryError } = await supabase
          .from('categories')
          .select('id, name')
          .order('name')

        if (queryError) {
          logSupabaseError('category loading', queryError)
          setCategoryError(getOperationErrorMessage(queryError, "We couldn't load categories."))
          return
        }

        setCategories(data || [])
      } catch (queryError) {
        logSupabaseError('category loading', queryError)
        setCategoryError(getOperationErrorMessage(queryError, "We couldn't load categories."))
      } finally {
        setCategoriesLoading(false)
      }
    }

    loadCategories()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoryDropdownOpen && !event.target.closest('.category-dropdown')) {
        setCategoryDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [categoryDropdownOpen])

  const handlePhotoChange = (e) => {
    const file = e.target.files[0]
    if (!file) return

    setError('')

    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, WEBP or GIF).')
      e.target.value = ''
      return
    }

    if (file.size > MAX_PHOTO_BYTES) {
      setError('Your photo is too large. Use an image under 5MB.')
      e.target.value = ''
      return
    }

    setPhoto(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const handleRemovePhoto = () => {
    setPhoto(null)
    setPhotoPreview(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!user) {
      setError('Please sign in to post a listing.')
      return
    }

    setUploading(true)

    try {
      if (!supabase) {
        setError('Supabase is not configured. Check the environment variables and try again.')
        return
      }

      if (!formData.category_id) {
        setError('Please select a category.')
        return
      }

      const cleanNumber = formData.whatsapp_number.replace(/[\s-]/g, '')
      if (!/^(?:0|\+?234)[789]\d{9}$/.test(cleanNumber)) {
        setError('Enter a valid Nigerian WhatsApp number, for example 08034567890.')
        return
      }

      let photoUrl = null

      // Upload photo if provided
      if (photo) {
        const fileExt = photo.name.split('.').pop().toLowerCase()
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`
        const filePath = `${user.id}/${fileName}`

        try {
          const { error: uploadError } = await supabase.storage
            .from('listing-photos')
            .upload(filePath, photo)

          if (uploadError) {
            logSupabaseError('image upload', uploadError)
            setError(getOperationErrorMessage(uploadError, "We couldn't upload your image."))
            return
          }

          const { data } = supabase.storage
            .from('listing-photos')
            .getPublicUrl(filePath)

          photoUrl = data.publicUrl
        } catch (uploadError) {
          logSupabaseError('image upload', uploadError)
          setError(getOperationErrorMessage(uploadError, "We couldn't upload your image."))
          return
        }
      }

      // Insert listing
      try {
        const { error: insertError } = await supabase
          .from('listings')
          .insert({
            name: formData.name.trim(),
            category_id: formData.category_id,
            description: formData.description.trim(),
            whatsapp_number: cleanNumber,
            student_department: formData.student_department.trim() || null,
            photo_url: photoUrl,
            user_id: user.id,
          })

        if (insertError) {
          logSupabaseError('listing insert', insertError)
          setError(getOperationErrorMessage(insertError, "We couldn't create your listing."))
          return
        }
      } catch (insertError) {
        logSupabaseError('listing insert', insertError)
        setError(getOperationErrorMessage(insertError, "We couldn't create your listing."))
        return
      }

      router.push(`/my-listings?success=${encodeURIComponent('Listing created successfully!')}`)
      router.refresh()
    } catch (err) {
      logSupabaseError('listing submission', err)
      setError(err.message || 'Failed to create listing')
    } finally {
      setUploading(false)
    }
  }

  if (loading) {
    return <p className="text-muted">Checking your account...</p>
  }

  if (!user) {
    return (
      <div className="bg-white border border-gray-200 p-6">
        <p className="text-primary mb-4">
          You need an account to post a listing. Posting is free.
        </p>
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/login?next=/post"
            className="inline-block bg-accent text-white text-center px-6 py-3 font-medium hover:opacity-90 transition-opacity"
          >
            Sign in or create an account
          </Link>
          <Link
            href="/"
            className="inline-block border border-gray-300 bg-white text-primary text-center px-6 py-3 font-medium hover:border-accent transition-colors"
          >
            Back to listings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-muted mb-4">
        Posting as <span className="text-primary font-medium">{user.email}</span>
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="bg-background border border-red-500 text-red-500 px-4 py-3">
            {error}
          </div>
        )}
        {categoryError && (
          <div className="bg-background border border-red-500 text-red-500 px-4 py-3">
            {categoryError}
          </div>
        )}

        <div>
          <label htmlFor="name" className="block text-sm font-medium text-primary mb-2">
            Listing name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            required
            maxLength={80}
            value={formData.name}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
          />
        </div>

        <div>
          <label htmlFor="category_id" className="block text-sm font-medium text-primary mb-2">
            Category *
          </label>
          <div className="relative category-dropdown">
            <button
              type="button"
              onClick={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
              className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white flex items-center justify-between"
            >
              <span className={formData.category_id ? 'text-primary' : 'text-muted'}>
                {formData.category_id
                  ? categories.find(c => c.id === formData.category_id)?.name || 'Select a category'
                  : 'Select a category'
                }
              </span>
              <ChevronDown className={`w-5 h-5 text-muted transition-transform ${categoryDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {categoryDropdownOpen && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-none shadow-lg max-h-60 overflow-auto">
                <button
                  type="button"
                  onClick={() => {
                    setFormData({ ...formData, category_id: '' })
                    setCategoryDropdownOpen(false)
                  }}
                  className="w-full px-4 py-3 text-left text-base hover:bg-gray-50 focus:outline-none focus:bg-gray-50"
                >
                  Select a category
                </button>
                {categoriesLoading ? (
                  <div className="px-4 py-3 text-muted text-sm">Loading categories...</div>
                ) : categories.length === 0 ? (
                  <div className="px-4 py-3 text-muted text-sm">
                    No categories available.
                  </div>
                ) : (
                  categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, category_id: category.id })
                        setCategoryDropdownOpen(false)
                      }}
                      className={`w-full px-4 py-3 text-left text-base hover:bg-gray-50 focus:outline-none focus:bg-gray-50 ${
                        formData.category_id === category.id ? 'bg-gray-50 font-medium' : ''
                      }`}
                    >
                      {category.name}
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-primary mb-2">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            required
            maxLength={1000}
            rows={4}
            value={formData.description}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
          />
        </div>

        <div>
          <label htmlFor="whatsapp_number" className="block text-sm font-medium text-primary mb-2">
            WhatsApp number *
          </label>
          <input
            type="text"
            id="whatsapp_number"
            name="whatsapp_number"
            required
            value={formData.whatsapp_number}
            onChange={handleChange}
            placeholder="+234..."
            className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
          />
        </div>

        <div>
          <label htmlFor="student_department" className="block text-sm font-medium text-primary mb-2">
            Student department (optional)
          </label>
          <input
            type="text"
            id="student_department"
            name="student_department"
            maxLength={60}
            value={formData.student_department}
            onChange={handleChange}
            className="w-full px-4 py-3 border border-gray-300 rounded-none focus:outline-none focus:border-accent text-base bg-white"
          />
        </div>

        <div>
          <label htmlFor="photo" className="block text-sm font-medium text-primary mb-2">
            Photo
          </label>

          {photoPreview ? (
            <div className="relative">
              <img
                src={photoPreview}
                alt="Preview"
                className="w-full h-64 object-cover rounded-lg border border-gray-200"
              />
              <button
                type="button"
                onClick={handleRemovePhoto}
                className="absolute top-2 right-2 bg-white border border-gray-300 rounded-full p-2 hover:bg-gray-50 transition-colors"
                aria-label="Remove photo"
              >
                <X className="w-4 h-4 text-primary" />
              </button>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-accent transition-colors">
              <Upload className="w-12 h-12 text-muted mx-auto mb-3" />
              <p className="text-sm text-muted mb-2">
                Upload a clear photo of your product (under 5MB)
              </p>
              <input
                type="file"
                id="photo"
                name="photo"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handlePhotoChange}
                className="w-full text-sm text-muted file:mr-4 file:py-2 file:px-4 file:rounded-none file:border-0 file:text-sm file:font-medium file:bg-accent file:text-white hover:file:opacity-90 cursor-pointer"
              />
            </div>
          )}
        </div>

        <p className="text-xs text-muted">
          Listings stay on the site for 30 days. You can feature a listing after posting to reach more buyers.
        </p>

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-accent text-white py-3 px-4 hover:opacity-90 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed font-medium text-base min-h-[44px] flex items-center justify-center transition-opacity"
        >
          {uploading ? 'Creating listing...' : 'Create listing'}
        </button>
      </form>
    </div>
  )
}
