import { useForm } from 'react-hook-form'; // Import useForm hook for form management
import Head from 'next/head'; // For managing document head (title, meta tags)
import { useState } from 'react'; // For managing component state
import styles from '../styles/AddSchool.module.css'; // Import CSS module for styling (we'll create this next)

// This is the main React component for the Add School page
export default function AddSchool() {
  // Initialize react-hook-form:
  // register: function to register form inputs
  // handleSubmit: function to manage form submission
  // errors: object containing validation errors
  // reset: function to clear form fields
  const { register, handleSubmit, formState: { errors }, reset } = useForm();

  // State variables for displaying messages after form submission
  const [message, setMessage] = useState('');      // Message text (e.g., success or error)
  const [isError, setIsError] = useState(false); // Flag to indicate if the message is an error
  const [isSubmitting, setIsSubmitting] = useState(false); // Flag to disable button during submission

  // Function that runs when the form is submitted and validation passes
  const onSubmit = async (data) => {
    setMessage(''); // Clear any previous messages
    setIsError(false);
    setIsSubmitting(true); // Disable the submit button

    // Create a FormData object to send form data, especially important for file uploads
    const formData = new FormData();
    for (const key in data) {
      if (key === 'image' && data[key][0]) {
        // If it's the 'image' field and a file is selected, append the actual File object
        formData.append(key, data[key][0]);
      } else {
        // For all other fields, append their text value
        formData.append(key, data[key]);
      }
    }

    try {
      // Send the form data to your API route (pages/api/add-school.js)
      const response = await fetch('/api/add-school', {
        method: 'POST', // Use POST method as defined in the API route
        body: formData, // The FormData object
        // Note: When sending FormData, the browser automatically sets the 'Content-Type' header to 'multipart/form-data'.
        // Do NOT manually set Content-Type here, it will break file uploads.
      });

      // Parse the JSON response from the API
      const result = await response.json();

      if (response.ok) { // If the HTTP status code is 2xx (e.g., 200, 201)
        setMessage(result.message); // Display success message
        setIsError(false);
        reset(); // Clear all form fields for a new entry
      } else { // If the HTTP status code is an error (e.g., 400, 500)
        setMessage(result.message || 'An unexpected error occurred.'); // Display error message
        setIsError(true);
      }
    } catch (error) {
      // Catch any network-related errors (e.g., server not reachable)
      console.error('Submission error:', error);
      setMessage('Network error, please try again.');
      setIsError(true);
    } finally {
      setIsSubmitting(false); // Re-enable the submit button regardless of outcome
    }
  };

  return (
    <div className={styles.container}>
      {/* Head component for SEO and browser tab title */}
      <Head>
        <title>Add New School</title>
        <meta name="description" content="Add new school details to the database" />
        <link rel="icon" href="/favicon.ico" /> {/* Standard favicon */}
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>Add New School</h1>

        {/* Form for adding school details */}
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          {/* Display dynamic messages (success/error) */}
          {message && (
            <p className={`${styles.message} ${isError ? styles.error : styles.success}`}>
              {message}
            </p>
          )}

          {/* Form Group for School Name */}
          <div className={styles.formGroup}>
            <label htmlFor="name">School Name:</label>
            <input
              id="name"
              {...register('name', { required: 'School name is required' })} // Register input with validation
              className={styles.input}
            />
            {errors.name && <p className={styles.errorText}>{errors.name.message}</p>} {/* Display validation error */}
          </div>

          {/* Form Group for Address */}
          <div className={styles.formGroup}>
            <label htmlFor="address">Address:</label>
            <textarea
              id="address"
              {...register('address', { required: 'Address is required' })}
              className={styles.textarea}
            />
            {errors.address && <p className={styles.errorText}>{errors.address.message}</p>}
          </div>

          {/* Form Group for City */}
          <div className={styles.formGroup}>
            <label htmlFor="city">City:</label>
            <input
              id="city"
              {...register('city', { required: 'City is required' })}
              className={styles.input}
            />
            {errors.city && <p className={styles.errorText}>{errors.city.message}</p>}
          </div>

          {/* Form Group for State */}
          <div className={styles.formGroup}>
            <label htmlFor="state">State:</label>
            <input
              id="state"
              {...register('state', { required: 'State is required' })}
              className={styles.input}
            />
            {errors.state && <p className={styles.errorText}>{errors.state.message}</p>}
          </div>

          {/* Form Group for Contact Number */}
          <div className={styles.formGroup}>
            <label htmlFor="contact">Contact Number:</label>
            <input
              id="contact"
              type="tel" // Semantic type for telephone numbers
              {...register('contact', {
                required: 'Contact number is required',
                pattern: {
                  value: /^[0-9+-\s()]*$/, // Basic regex for phone numbers
                  message: 'Invalid contact number format',
                },
              })}
              className={styles.input}
            />
            {errors.contact && <p className={styles.errorText}>{errors.contact.message}</p>}
          </div>

          {/* Form Group for Email ID */}
          <div className={styles.formGroup}>
            <label htmlFor="email_id">Email ID:</label>
            <input
              id="email_id"
              type="email" // Semantic type for email
              {...register('email_id', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // Standard email regex
                  message: 'Invalid email address',
                },
              })}
              className={styles.input}
            />
            {errors.email_id && <p className={styles.errorText}>{errors.email_id.message}</p>}
          </div>

          {/* Form Group for School Image Upload */}
          <div className={styles.formGroup}>
            <label htmlFor="image">School Image:</label>
            <input
              id="image"
              type="file"
              accept="image/*" // Restrict file selection to image types
              {...register('image')} // Register file input. 'image' matches the API route's field name.
              className={styles.fileInput}
            />
            {errors.image && <p className={styles.errorText}>{errors.image.message}</p>}
          </div>

          {/* Submit Button */}
          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? 'Adding School...' : 'Add School'} {/* Change text while submitting */}
          </button>
        </form>
      </main>
    </div>
  );
}