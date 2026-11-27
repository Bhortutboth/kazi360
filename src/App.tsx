import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { WorkspaceShell } from './components/WorkspaceShell';
import { ProfessionalDashboard } from './components/professional/ProfessionalDashboard';
import { WorkPassportView } from './components/professional/WorkPassportView';
import { SkillsCredentialsView } from './components/professional/SkillsCredentialsView';
import { PortfolioView } from './components/professional/PortfolioView';
import { AssessmentsView } from './components/professional/AssessmentsView';
import { WorkReadinessView } from './components/professional/WorkReadinessView';
import { OpportunitiesView } from './components/professional/OpportunitiesView';
import { PaymentsInvoicesView } from './components/professional/PaymentsInvoicesView';
import { EmployerPortal } from './components/employer/EmployerPortal';
import { PublicPassportVerifier } from './components/passport/PublicPassportVerifier';
import { AdminDashboard } from './components/admin/AdminDashboard';

function KaziRouter() {
  const { route } = useApp();

  if (route === 'landing') {
    return <LandingPage />;
  }

  return (
    <WorkspaceShell>
      {route === 'dashboard' && <ProfessionalDashboard />}
      {route === 'passport' && <WorkPassportView />}
      {route === 'skills' && <SkillsCredentialsView />}
      {route === 'portfolio' && <PortfolioView />}
      {route === 'assessments' && <AssessmentsView />}
      {route === 'readiness' && <WorkReadinessView />}
      {route === 'opportunities' && <OpportunitiesView />}
      {route === 'invoices' && <PaymentsInvoicesView />}
      {route === 'employer' && <EmployerPortal />}
      {route === 'verify' && <PublicPassportVerifier />}
      {route === 'admin' && <AdminDashboard />}
    </WorkspaceShell>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <KaziRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
