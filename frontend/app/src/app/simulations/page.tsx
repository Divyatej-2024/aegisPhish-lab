import type { Metadata } from 'next';
import Simulations from './Simulations';

export const metadata: Metadata = { title: 'Simulations', description: 'Phishing attacks that unfold step by step, with a consequence for every choice.' };
export default function SimulationsPage() { return <Simulations />; }
