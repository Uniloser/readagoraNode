import { ApplicationFrame } from '@/components/application/frame';
import { DiscoveryPage } from '@/components/application/discovery';

export const metadata = { title: 'Read stories and comics', description: 'Browse stories and comics from independent creators, and find something worth reading.' };

export default function HomePage() {
  return <ApplicationFrame><DiscoveryPage /></ApplicationFrame>;
}
