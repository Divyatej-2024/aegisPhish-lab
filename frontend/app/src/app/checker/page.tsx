import type { Metadata } from 'next';
import Checker from './Checker';

export const metadata: Metadata = { title: 'Message checker', description: 'Paste a suspicious message to see its warning signs explained. Nothing leaves your browser.' };
export default function CheckerPage() { return <Checker />; }
