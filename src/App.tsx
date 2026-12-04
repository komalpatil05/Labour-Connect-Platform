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
  const { route } = useLabourConnect();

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
