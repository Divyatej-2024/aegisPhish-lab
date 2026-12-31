import type { Metadata } from 'next';
import ProgressPage from './ProgressPage';

export const metadata: Metadata = { title: 'Your progress' };
export default function Page() { return <ProgressPage />; }
