import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <>
      <Head>
        <title>YatraPay - Smart Traveler-Assisted Parcel Delivery</title>
        <meta name="description" content="Route-locked, intent-verified travel assistance network" />
      </Head>
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-xl blur opacity-75"></div>
            <div className="relative w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center">
              <span className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">Y</span>
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white">YatraPay</h1>
          <p className="text-gray-400 mt-2">Loading...</p>
        </div>
      </div>
    </>
  );
}
