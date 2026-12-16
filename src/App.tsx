import { LabourConnectProvider, useLabourConnect } from './store/LabourConnectContext';
import { LandingScreen } from './screens/LandingScreen';
import { SignInRegisterScreen } from './screens/SignInRegisterScreen';
import { FindJobsScreen } from './screens/FindJobsScreen';
import { JobDetailScreen } from './screens/JobDetailScreen';
import { MyApplicationsScreen } from './screens/MyApplicationsScreen';
import { LabourerProfileScreen } from './screens/LabourerProfileScreen';
import { EmployerDashboardScreen } from './screens/EmployerDashboardScreen';
import { FindWorkersScreen } from './screens/FindWorkersScreen';
import { ApplicantsScreen } from './screens/ApplicantsScreen';
import { PostJobScreen } from './screens/PostJobScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { AdminConsoleScreen } from './screens/AdminConsoleScreen';

function ScreenRouter() {
  const { route, authLoading, session, profile } = useLabourConnect();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface text-light-on-surface">
        <div className="flex flex-col items-center gap-gutter-sm">
          <div
            className="w-9 h-9 rounded-full border-3 border-light-outline-variant border-t-light-primary animate-spin"
            aria-hidden="true"
          />
          <p className="font-label text-label-lg text-light-on-surface-variant">
            Checking session...
          </p>
        </div>
      </div>
    );
  }

  const isProtectedRoute =
    route.name !== 'landing' && route.name !== 'auth' && route.name !== 'admin-console';

  if (isProtectedRoute && !session.signedIn) {
    return <SignInRegisterScreen initialMode="signin" />;
  }

  if (route.name === 'auth' && session.signedIn && profile) {
    return profile.role === 'employer' ? <EmployerDashboardScreen /> : <FindJobsScreen />;
  }

  if (session.signedIn && profile) {
    const isEmployerRoute =
      route.name === 'employer-dashboard' ||
      route.name === 'find-workers' ||
      route.name === 'applicants' ||
      route.name === 'post-job';
    const isLabourRoute =
      route.name === 'find-jobs' ||
      route.name === 'job-detail' ||
      route.name === 'my-applications' ||
      route.name === 'labourer-profile';

    if (profile.role === 'labour' && isEmployerRoute) {
      return <FindJobsScreen />;
    }
    if (profile.role === 'employer' && isLabourRoute) {
      return <EmployerDashboardScreen />;
    }
  }

  switch (route.name) {
    case 'landing':
      return <LandingScreen />;
    case 'auth':
      return <SignInRegisterScreen initialMode={route.mode} />;
    case 'find-jobs':
      return <FindJobsScreen />;
    case 'job-detail':
      return <JobDetailScreen jobId={route.jobId} />;
    case 'my-applications':
      return <MyApplicationsScreen />;
    case 'labourer-profile':
      return <LabourerProfileScreen />;
    case 'employer-dashboard':
      return <EmployerDashboardScreen />;
    case 'find-workers':
      return <FindWorkersScreen />;
    case 'applicants':
      return <ApplicantsScreen jobId={route.jobId} />;
    case 'post-job':
      return <PostJobScreen editJobId={route.jobId} />;
    case 'notifications':
      return <NotificationsScreen />;
    case 'admin-console':
      return <AdminConsoleScreen />;
  }
}

export default function App() {
  return (
    <LabourConnectProvider>
      <ScreenRouter />
    </LabourConnectProvider>
  );
}
