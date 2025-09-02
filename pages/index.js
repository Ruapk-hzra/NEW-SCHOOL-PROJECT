import Head from 'next/head';
import Link from 'next/link';
import styles from '../styles/Home.module.css';

export default function Home() {
  return (
    <div className={styles.container}>
      <Head>
        <title>School App Home</title>
        <meta name="description" content="Mini-project for school management" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <main className={styles.main}>
        <h1 className={styles.title}>
          Welcome to the School Management App!
        </h1>

        <p className={styles.description}>Choose an option:</p>

        <div className={styles.grid}>
          <Link href="/addSchool" className={styles.card}>
            <h2>Add New School &rarr;</h2>
            <p>Input details and upload an image for a new school.</p>
          </Link>

          <Link href="/showSchools" className={styles.card}>
            <h2>View Schools &rarr;</h2>
            <p>Browse the list of all registered schools.</p>
          </Link>
        </div>
      </main>
    </div>
  );
}
