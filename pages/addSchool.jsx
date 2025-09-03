import { useForm } from 'react-hook-form';
import Head from 'next/head';
import { useState } from 'react';
import Link from 'next/link';
import styles from '../styles/AddSchool.module.css';

export default function AddSchool() {
  const { register, handleSubmit, formState: { errors }, reset } = useForm();
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setMessage('');
    setIsError(false);
    setIsSubmitting(true);

    const formData = new FormData();
    for (const key in data) {
      if (key === 'image' && data[key][0]) {
        formData.append(key, data[key][0]);
      } else {
        formData.append(key, data[key]);
      }
    }

    try {
      const response = await fetch('/api/add-school', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setMessage(result.message);
        setIsError(false);
        reset();
      } else {
        setMessage(result.message || 'An unexpected error occurred.');
        setIsError(true);
      }
    } catch (error) {
      console.error('Submission error:', error);
      setMessage('Network error, please try again.');
      setIsError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <Head>
        <title>Add New School</title>
        <meta name="description" content="Add new school details to the database" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <div className={styles.backLinkContainer}>
          <Link href="/" className={styles.backLink}>
            &larr; Back to Home
          </Link>
        </div>

        <h1 className={styles.title}>Add New School</h1>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          {message && (
            <p className={`${styles.message} ${isError ? styles.error : styles.success}`}>
              {message}
            </p>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="name">School Name:</label>
            <input
              id="name"
              {...register('name', { required: 'School name is required' })}
              className={styles.input}
              placeholder="Enter school name"
            />
            {errors.name && <p className={styles.errorText}>{errors.name.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="address">Address:</label>
            <textarea
              id="address"
              {...register('address', { required: 'Address is required' })}
              className={styles.textarea}
              placeholder="Enter full address"
            />
            {errors.address && <p className={styles.errorText}>{errors.address.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="city">City:</label>
            <input
              id="city"
              {...register('city', { required: 'City is required' })}
              className={styles.input}
              placeholder="Enter city"
            />
            {errors.city && <p className={styles.errorText}>{errors.city.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="state">State:</label>
            <input
              id="state"
              {...register('state', { required: 'State is required' })}
              className={styles.input}
              placeholder="Enter state"
            />
            {errors.state && <p className={styles.errorText}>{errors.state.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="contact">Contact Number:</label>
            <input
              id="contact"
              type="tel"
              {...register('contact', {
                required: 'Contact number is required',
                pattern: {
                  value: /^[0-9+-\s()]*$/,
                  message: 'Invalid contact number format',
                },
              })}
              className={styles.input}
              placeholder="e.g., +1 (123) 456-7890"
            />
            {errors.contact && <p className={styles.errorText}>{errors.contact.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email_id">Email ID:</label>
            <input
              id="email_id"
              type="email"
              {...register('email_id', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Invalid email address',
                },
              })}
              className={styles.input}
              placeholder="e.g., contact@school.com"
            />
            {errors.email_id && <p className={styles.errorText}>{errors.email_id.message}</p>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="image">School Image:</label>
            <input
              id="image"
              type="file"
              accept="image/*"
              {...register('image')}
              className={styles.fileInput}
            />
            {errors.image && <p className={styles.errorText}>{errors.image.message}</p>}
          </div>

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? 'Adding School...' : 'Add School'}
          </button>
        </form>
      </main>

      <div className={styles.bgShape1}></div>
      <div className={styles.bgShape2}></div>
      <div className={styles.bgShape3}></div>
      <div className={styles.bgShape4}></div>

    </div>
  );
}