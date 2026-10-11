import { cookies } from 'next/headers';
import HomeClient from './HomeClient';

export default async function Page() {
  const cookieStore = await cookies();
  const hasSeenIntro = cookieStore.get('career_intro_seen')?.value === 'true';

  return <HomeClient initialHasSeenIntro={hasSeenIntro} />;
}

