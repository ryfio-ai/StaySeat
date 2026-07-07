import { MultiStepPropertyForm } from '@/components/owner/MultiStepPropertyForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Register Property | StaySeat Owner Dashboard',
  description: 'Add your PG, Hostel, or Rental property to StaySeat.',
};

export default function AddPropertyPage() {
  return (
    <div className="min-h-screen bg-gray-50 py-10">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <MultiStepPropertyForm />
      </div>
    </div>
  );
}
