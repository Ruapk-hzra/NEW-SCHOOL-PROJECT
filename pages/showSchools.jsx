import Head from 'next/head';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import styles from '../styles/ShowSchools.module.css';

export default function ShowSchools() {
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSchools = async () => {
      try {
        const response = await fetch('/api/schools');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setSchools(data);
      } catch (e) {
        setError('Failed to load schools. Please ensure the server is running and data exists.');
        console.error('Fetching schools failed:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchSchools();
  }, []);

  if (loading) {
    return <div className={styles.loading}>Loading schools...</div>;
  }

  if (error) {
    return <div className={styles.error}>{error}</div>;
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Our Schools</title>
        <meta name="description" content="List of schools in our database" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>Schools Near You</h1>

        {schools.length === 0 ? (
          <p className={styles.noSchools}>No schools found. Add some from the "Add School" page!</p>
        ) : (
          <div className={styles.schoolGrid}>
            {schools.map((school) => (
              <div key={school.id} className={styles.schoolCard}>
                {school.image ? (
                  <div className={styles.imageContainer}>
                    <Image
                      src={school.image}
                      alt={`Image of ${school.name}`}
                      layout="fill"
                      objectFit="cover"
                      className={styles.schoolImage}
                    />
                  </div>
                ) : (
                  <div className={styles.noImage}>No Image Available</div>
                )}
                <div className={styles.schoolDetails}>
                  <h2 className={styles.schoolName}>{school.name}</h2>
                  <p className={styles.schoolLocation}>{school.address}, {school.city}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}