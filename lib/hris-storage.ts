import { useEffect, useState } from 'react';
import {
  initialCompetencies,
  initialDepartments,
  initialElearningAttempts,
  initialElearningCertificates,
  initialElearningCourses,
  initialEmployees,
  initialJobdesks,
  initialPositions,
  initialTrainings,
} from './store';
import {
  Department,
  ElearningAttempt,
  ElearningCertificate,
  ElearningCourse,
  Employee,
  EmployeeCompetency,
  JobdeskTask,
  OrgPosition,
  TrainingProgram,
} from './types';

export function usePersistedState<T>(key: string, defaultValue: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(defaultValue);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(key);
      if (saved) {
        setState(JSON.parse(saved));
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, [key]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [key, state, hydrated]);

  return [state, setState];
}

export const STORAGE_KEYS = {
  EMPLOYEES: 'nexa_hris_employees_v1',
  DEPARTMENTS: 'nexa_hris_departments_v1',
  POSITIONS: 'nexa_hris_positions_v1',
  JOBDESKS: 'nexa_hris_jobdesks_v1',
  AVAILABLE_HOURS: 'nexa_hris_available_hours_v1',
  COMPETENCIES: 'nexa_hris_competencies_v1',
  TRAININGS: 'nexa_hris_trainings_v1',
  ELEARNING_COURSES: 'nexa_hris_elearning_courses_v1',
  ELEARNING_ATTEMPTS: 'nexa_hris_elearning_attempts_v1',
  ELEARNING_CERTIFICATES: 'nexa_hris_elearning_certificates_v1',
};

export function useHrisOrgData() {
  const [employees, setEmployees] = usePersistedState<Employee[]>(
    STORAGE_KEYS.EMPLOYEES,
    initialEmployees
  );
  const [departments, setDepartments] = usePersistedState<Department[]>(
    STORAGE_KEYS.DEPARTMENTS,
    initialDepartments
  );
  const [positions, setPositions] = usePersistedState<OrgPosition[]>(
    STORAGE_KEYS.POSITIONS,
    initialPositions
  );
  const [jobdesks, setJobdesks] = usePersistedState<JobdeskTask[]>(
    STORAGE_KEYS.JOBDESKS,
    initialJobdesks
  );
  const [availableHoursPerMonth, setAvailableHoursPerMonth] = usePersistedState<number>(
    STORAGE_KEYS.AVAILABLE_HOURS,
    173
  );
  const [competencies, setCompetencies] = usePersistedState<EmployeeCompetency[]>(
    STORAGE_KEYS.COMPETENCIES,
    initialCompetencies
  );
  const [trainings, setTrainings] = usePersistedState<TrainingProgram[]>(
    STORAGE_KEYS.TRAININGS,
    initialTrainings
  );
  const [elearningCourses, setElearningCourses] = usePersistedState<ElearningCourse[]>(
    STORAGE_KEYS.ELEARNING_COURSES,
    initialElearningCourses
  );
  const [elearningAttempts, setElearningAttempts] = usePersistedState<ElearningAttempt[]>(
    STORAGE_KEYS.ELEARNING_ATTEMPTS,
    initialElearningAttempts
  );
  const [elearningCertificates, setElearningCertificates] = usePersistedState<ElearningCertificate[]>(
    STORAGE_KEYS.ELEARNING_CERTIFICATES,
    initialElearningCertificates
  );

  return {
    employees,
    setEmployees,
    departments,
    setDepartments,
    positions,
    setPositions,
    jobdesks,
    setJobdesks,
    availableHoursPerMonth,
    setAvailableHoursPerMonth,
    competencies,
    setCompetencies,
    trainings,
    setTrainings,
    elearningCourses,
    setElearningCourses,
    elearningAttempts,
    setElearningAttempts,
    elearningCertificates,
    setElearningCertificates,
  };
}
