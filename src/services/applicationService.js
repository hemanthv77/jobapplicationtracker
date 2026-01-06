import { db } from '../config/firebase';
import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  writeBatch,
  Timestamp,
  increment,
  setDoc,
} from 'firebase/firestore';

/**
 * Format date to YYYY-MM-DD string for consistent date keys (using local timezone)
 */
const formatDateKey = (date) => {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get today's date key
 */
const getTodayKey = () => formatDateKey(new Date());

/**
 * Add a new application and update daily summary atomically
 * @param {string} userId - The user's ID
 * @param {object} applicationData - Application details (company, position, status, etc.)
 * @returns {Promise<string>} - The new application's ID
 */
export const addApplication = async (userId, applicationData) => {
  const batch = writeBatch(db);
  const timestamp = Timestamp.now();
  const dateKey = formatDateKey(timestamp.toDate());

  // Reference for new application
  const applicationsRef = collection(db, 'users', userId, 'applications');
  const newAppRef = doc(applicationsRef);

  // Reference for daily summary
  const summaryRef = doc(db, 'users', userId, 'dailySummaries', dateKey);

  // Add the application
  batch.set(newAppRef, {
    ...applicationData,
    createdAt: timestamp,
    updatedAt: timestamp,
    dateApplied: dateKey,
  });

  // Update or create daily summary with increment
  batch.set(
    summaryRef,
    {
      date: dateKey,
      count: increment(1),
      lastUpdated: timestamp,
    },
    { merge: true }
  );

  // Commit the batch
  await batch.commit();

  return newAppRef.id;
};

/**
 * Remove an application and update daily summary atomically
 * @param {string} userId - The user's ID
 * @param {string} applicationId - The application's ID to remove
 * @param {string|Date} date - The date the application was created
 * @returns {Promise<void>}
 */
export const removeApplication = async (userId, applicationId, date) => {
  const batch = writeBatch(db);
  const dateKey = formatDateKey(date);
  const timestamp = Timestamp.now();

  // Reference for the application to delete
  const appRef = doc(db, 'users', userId, 'applications', applicationId);

  // Reference for daily summary
  const summaryRef = doc(db, 'users', userId, 'dailySummaries', dateKey);

  // Delete the application
  batch.delete(appRef);

  // Decrement the daily summary count
  batch.set(
    summaryRef,
    {
      count: increment(-1),
      lastUpdated: timestamp,
    },
    { merge: true }
  );

  // Commit the batch
  await batch.commit();
};

/**
 * Get today's application count
 * @param {string} userId - The user's ID
 * @returns {Promise<number>} - Today's count
 */
export const getTodayCount = async (userId) => {
  const dateKey = getTodayKey();
  return getDateCount(userId, dateKey);
};

/**
 * Get application count for a specific date
 * @param {string} userId - The user's ID
 * @param {string|Date} date - The date to check
 * @returns {Promise<number>} - Count for that date
 */
export const getDateCount = async (userId, date) => {
  const dateKey = formatDateKey(date);
  const summaryRef = doc(db, 'users', userId, 'dailySummaries', dateKey);
  
  const summaryDoc = await getDoc(summaryRef);
  
  if (summaryDoc.exists()) {
    return summaryDoc.data().count || 0;
  }
  
  return 0;
};

/**
 * Get daily summaries for a date range
 * @param {string} userId - The user's ID
 * @param {string|Date} startDate - Start of date range
 * @param {string|Date} endDate - End of date range
 * @returns {Promise<Array>} - Array of daily summaries
 */
export const getDailySummaries = async (userId, startDate, endDate) => {
  const startKey = formatDateKey(startDate);
  const endKey = formatDateKey(endDate);

  const summariesRef = collection(db, 'users', userId, 'dailySummaries');
  const q = query(
    summariesRef,
    where('date', '>=', startKey),
    where('date', '<=', endKey),
    orderBy('date', 'asc')
  );

  const querySnapshot = await getDocs(q);
  const summaries = [];

  querySnapshot.forEach((doc) => {
    summaries.push({
      id: doc.id,
      ...doc.data(),
    });
  });

  return summaries;
};

/**
 * Get all applications for a user
 * @param {string} userId - The user's ID
 * @returns {Promise<Array>} - Array of applications
 */
export const getAllApplications = async (userId) => {
  const applicationsRef = collection(db, 'users', userId, 'applications');
  const q = query(applicationsRef, orderBy('createdAt', 'desc'));

  const querySnapshot = await getDocs(q);
  const applications = [];

  querySnapshot.forEach((doc) => {
    applications.push({
      id: doc.id,
      ...doc.data(),
    });
  });

  return applications;
};

/**
 * Get applications by status
 * @param {string} userId - The user's ID
 * @param {string} status - Status to filter by
 * @returns {Promise<Array>} - Array of applications with that status
 */
export const getApplicationsByStatus = async (userId, status) => {
  const applicationsRef = collection(db, 'users', userId, 'applications');
  const q = query(
    applicationsRef,
    where('status', '==', status),
    orderBy('createdAt', 'desc')
  );

  const querySnapshot = await getDocs(q);
  const applications = [];

  querySnapshot.forEach((doc) => {
    applications.push({
      id: doc.id,
      ...doc.data(),
    });
  });

  return applications;
};

/**
 * Update an application's details
 * @param {string} userId - The user's ID
 * @param {string} applicationId - The application's ID
 * @param {object} updates - Fields to update
 * @returns {Promise<void>}
 */
export const updateApplication = async (userId, applicationId, updates) => {
  const appRef = doc(db, 'users', userId, 'applications', applicationId);
  
  await setDoc(
    appRef,
    {
      ...updates,
      updatedAt: Timestamp.now(),
    },
    { merge: true }
  );
};

/**
 * Get application statistics
 * @param {string} userId - The user's ID
 * @returns {Promise<object>} - Statistics object
 */
export const getApplicationStats = async (userId) => {
  const applications = await getAllApplications(userId);
  
  const stats = {
    total: applications.length,
    applied: 0,
    interviewing: 0,
    offered: 0,
    rejected: 0,
    accepted: 0,
  };

  applications.forEach((app) => {
    const status = app.status?.toLowerCase();
    if (stats.hasOwnProperty(status)) {
      stats[status]++;
    } else if (status === 'interview' || status === 'interviewing') {
      stats.interviewing++;
    } else if (status === 'offer' || status === 'offered') {
      stats.offered++;
    }
  });

  return stats;
};

export default {
  addApplication,
  removeApplication,
  getTodayCount,
  getDateCount,
  getDailySummaries,
  getAllApplications,
  getApplicationsByStatus,
  updateApplication,
  getApplicationStats,
};
