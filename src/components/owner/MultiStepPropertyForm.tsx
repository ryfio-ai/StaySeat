'use client';

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { TagInput } from '../ui/TagInput';
import { RoomBedBuilder, FloorInput } from './RoomBedBuilder';
import { insertFullProperty, uploadPropertyPhoto } from '@/lib/queries/owner';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { Loader2, CheckCircle2, ChevronRight, ChevronLeft, MapPin } from 'lucide-react';
import Image from 'next/image';

const LeafletPinPicker = dynamic(() => import('./LeafletPinPicker'), {
  ssr: false,
  loading: () => <div className="h-[300px] bg-gray-100 animate-pulse rounded-lg flex items-center justify-center text-ink-30">Loading Map...</div>
});

const propertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  property_type: z.enum(['boys_pg', 'girls_pg', 'family_rental', 'bachelor_rental', 'shared_room', 'independent_room', 'apartment', 'hostel', 'co_living']),
  gender_preference: z.enum(['male', 'female', 'any']),
  monthly_rent_from: z.number().min(1000, 'Rent must be at least 1000'),
  security_deposit: z.number().min(0),
  address: z.string().min(10, 'Address must be at least 10 characters'),
  area: z.string().min(3, 'Area is required'),
  latitude: z.number().min(8).max(37), // Valid for India
  longitude: z.number().min(68).max(97),
  nearby_landmarks: z.array(z.string()),
  amenities: z.array(z.string()),
  rules: z.string().optional(),
});

type PropertyFormValues = z.infer<typeof propertySchema>;

const STEPS = ['Basic Details', 'Location', 'Photos & Amenities', 'Floor Plan'];

export function MultiStepPropertyForm() {
  const { user } = useAuth();
  const router = useRouter();
  
  const [currentStep, setCurrentStep] = useState(0);
  const [floors, setFloors] = useState<FloorInput[]>([]);
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, control, handleSubmit, trigger, watch, formState: { errors } } = useForm<PropertyFormValues>({
    resolver: zodResolver(propertySchema),
    defaultValues: {
      title: '',
      property_type: 'boys_pg',
      gender_preference: 'male',
      monthly_rent_from: 5000,
      security_deposit: 10000,
      address: '',
      area: '',
      latitude: 0,
      longitude: 0,
      nearby_landmarks: [],
      amenities: ['wifi', 'washing machine'],
      rules: 'No smoking, No drinking',
    },
    mode: 'onChange'
  });

  const baseRent = watch('monthly_rent_from');

  const nextStep = async () => {
    let fieldsToValidate: any[] = [];
    if (currentStep === 0) fieldsToValidate = ['title', 'property_type', 'gender_preference', 'monthly_rent_from', 'security_deposit'];
    if (currentStep === 1) fieldsToValidate = ['address', 'area', 'latitude', 'longitude'];
    
    if (fieldsToValidate.length > 0) {
      const isStepValid = await trigger(fieldsToValidate as any);
      if (!isStepValid) return;
    }
    
    setCurrentStep(prev => Math.min(prev + 1, STEPS.length - 1));
  };

  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setPhotoFiles(prev => [...prev, ...files].slice(0, 5)); // Max 5 photos
    }
  };

  const removePhoto = (index: number) => {
    setPhotoFiles(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: PropertyFormValues) => {
    if (!user) {
      setError('You must be logged in to create a property.');
      return;
    }
    if (floors.length === 0) {
      setError('You must add at least one floor with rooms/beds.');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);

    try {
      const photoUrls: string[] = [];
      for (const file of photoFiles) {
        const url = await uploadPropertyPhoto(file);
        photoUrls.push(url);
      }

      const propertyData = {
        owner_id: user.id,
        title: data.title,
        property_type: data.property_type,
        gender_preference: data.gender_preference,
        monthly_rent_from: data.monthly_rent_from,
        security_deposit: data.security_deposit,
        address: data.address,
        area: data.area,
        latitude: data.latitude,
        longitude: data.longitude,
        nearby_colleges: data.nearby_landmarks.filter(l => l.toLowerCase().includes('college') || l.toLowerCase().includes('institute')),
        nearby_companies: data.nearby_landmarks.filter(l => l.toLowerCase().includes('park') || l.toLowerCase().includes('tech')),
        amenities: data.amenities,
        rules: data.rules,
        photos: photoUrls,
        status: 'pending' as const, // Requires admin approval
      };

      const result = await insertFullProperty(propertyData, floors);
      
      router.push(`/property/${result.id}?success=true`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred while saving the property.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-ticket border border-hairline overflow-hidden flex flex-col">
      {/* Progress Header (Ticketing theme) */}
      <div className="bg-ink-navy p-6 relative flex flex-col">
        <h2 className="text-white font-display text-2xl mb-4">Register Property</h2>
        <div className="flex items-center justify-between relative z-10">
          {STEPS.map((step, idx) => (
            <div key={idx} className="flex flex-col items-center flex-1 relative">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-mono font-bold text-sm transition-colors z-10 ${
                idx <= currentStep ? 'bg-marigold text-ink-navy' : 'bg-ink-navy border-2 border-ink-60 text-ink-60'
              }`}>
                {idx < currentStep ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-wider mt-2 transition-colors ${
                idx <= currentStep ? 'text-white' : 'text-ink-60'
              }`}>
                {step}
              </span>
              {idx < STEPS.length - 1 && (
                <div className={`absolute top-4 left-1/2 w-full h-[2px] -translate-y-1/2 transition-colors ${
                  idx < currentStep ? 'bg-marigold' : 'bg-ink-60'
                }`} />
              )}
            </div>
          ))}
        </div>
        {/* Fake perforations */}
        <div className="absolute -bottom-2 left-0 w-full flex justify-between px-4 z-20">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="w-3 h-3 rounded-full bg-paper" />
          ))}
        </div>
      </div>

      <div className="p-6 pt-10">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 0: Basic Details */}
          {currentStep === 0 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Property Title</label>
                <input 
                  {...register('title')} 
                  className="w-full px-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none transition-all font-medium text-ink-navy" 
                  placeholder="e.g. Cozy Boys PG near KCT"
                />
                {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Property Type</label>
                  <select 
                    {...register('property_type')} 
                    className="w-full px-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none bg-white font-medium text-ink-navy"
                  >
                    <option value="boys_pg">Boys PG</option>
                    <option value="girls_pg">Girls PG</option>
                    <option value="hostel">Hostel</option>
                    <option value="co_living">Co-Living</option>
                    <option value="apartment">Apartment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Gender Preference</label>
                  <select 
                    {...register('gender_preference')} 
                    className="w-full px-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none bg-white font-medium text-ink-navy"
                  >
                    <option value="male">Male Only</option>
                    <option value="female">Female Only</option>
                    <option value="any">Any / Co-ed</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Base Monthly Rent (Starts From)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-30 font-medium">₹</span>
                    <input 
                      type="number" 
                      {...register('monthly_rent_from', { valueAsNumber: true })} 
                      className="w-full pl-8 pr-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none font-mono font-bold text-ink-navy"
                    />
                  </div>
                  {errors.monthly_rent_from && <p className="text-red-500 text-xs mt-1">{errors.monthly_rent_from.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Security Deposit</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-30 font-medium">₹</span>
                    <input 
                      type="number" 
                      {...register('security_deposit', { valueAsNumber: true })} 
                      className="w-full pl-8 pr-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none font-mono font-bold text-ink-navy"
                    />
                  </div>
                  {errors.security_deposit && <p className="text-red-500 text-xs mt-1">{errors.security_deposit.message}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Location */}
          {currentStep === 1 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Full Address</label>
                  <textarea 
                    {...register('address')} 
                    rows={2}
                    className="w-full px-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none transition-all text-ink-navy" 
                  />
                  {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Locality / Area</label>
                  <input 
                    {...register('area')} 
                    className="w-full px-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none text-ink-navy" 
                    placeholder="e.g. Saravanampatti"
                  />
                  {errors.area && <p className="text-red-500 text-xs mt-1">{errors.area.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Nearby Landmarks (Tags)</label>
                  <Controller
                    control={control}
                    name="nearby_landmarks"
                    render={({ field }) => (
                      <TagInput value={field.value} onChange={field.onChange} placeholder="KCT Tech Park, enter..." />
                    )}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Map Location</label>
                <Controller
                  control={control}
                  name="latitude"
                  render={({ field: { value: lat, onChange: setLat } }) => (
                    <Controller
                      control={control}
                      name="longitude"
                      render={({ field: { value: lng, onChange: setLng } }) => (
                        <LeafletPinPicker 
                          latitude={lat} 
                          longitude={lng} 
                          onChange={(newLat, newLng) => {
                            setLat(newLat);
                            setLng(newLng);
                          }} 
                        />
                      )}
                    />
                  )}
                />
                {(errors.latitude || errors.longitude) && <p className="text-red-500 text-xs mt-1">Please select a valid location on the map.</p>}
              </div>
            </div>
          )}

          {/* Step 2: Photos & Amenities */}
          {currentStep === 2 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Upload Photos</label>
                <div className="border-2 border-dashed border-hairline rounded-lg p-6 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer relative">
                  <input 
                    type="file" 
                    multiple 
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <div className="text-center">
                    <span className="font-bold text-marigold">Click to browse</span> or drag images here
                    <p className="text-xs text-ink-60 mt-1">Max 5 photos. JPG/PNG supported.</p>
                  </div>
                </div>
                
                {photoFiles.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
                    {photoFiles.map((file, idx) => (
                      <div key={idx} className="relative aspect-square rounded-md overflow-hidden border border-hairline group">
                        <Image src={URL.createObjectURL(file)} alt="Preview" fill className="object-cover" />
                        <button 
                          type="button" 
                          onClick={() => removePhoto(idx)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <MapPin className="w-3 h-3 rotate-45" /> {/* Just an X icon alternative */}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">Amenities</label>
                <Controller
                  control={control}
                  name="amenities"
                  render={({ field }) => (
                    <TagInput value={field.value} onChange={field.onChange} placeholder="WiFi, AC, Washing Machine..." />
                  )}
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-ink-60 mb-1">House Rules (Optional)</label>
                <textarea 
                  {...register('rules')} 
                  rows={3}
                  className="w-full px-4 py-2 border border-hairline rounded-md focus:ring-2 focus:ring-marigold outline-none transition-all text-ink-navy" 
                  placeholder="Gate closes at 10 PM. No outside food..."
                />
              </div>
            </div>
          )}

          {/* Step 3: Floor Plan Builder */}
          {currentStep === 3 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
                <h4 className="font-bold text-blue-900 mb-1">Visual Floor Plan Builder</h4>
                <p className="text-sm text-blue-800">Add floors, then add rooms to floors. Define bed setups to enable the visual Bed Map for seekers.</p>
              </div>

              <RoomBedBuilder 
                floors={floors} 
                onChange={setFloors} 
                baseRent={baseRent}
              />
            </div>
          )}

          {/* Navigation */}
          <div className="pt-6 border-t border-hairline flex items-center justify-between mt-8">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 0 || isSubmitting}
              className={`flex items-center font-bold px-4 py-2 rounded transition-colors ${
                currentStep === 0 ? 'text-ink-30 cursor-not-allowed' : 'text-ink-navy hover:bg-gray-100'
              }`}
            >
              <ChevronLeft className="w-5 h-5 mr-1" /> Back
            </button>
            
            {currentStep < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                className="bg-ink-navy text-white font-bold px-6 py-2 rounded flex items-center hover:bg-ink-navy/90 transition-colors"
              >
                Next <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-marigold text-ink-navy font-bold px-6 py-2 rounded flex items-center hover:bg-marigold-deep transition-colors disabled:opacity-70"
              >
                {isSubmitting ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Saving...</>
                ) : (
                  'Publish Property'
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
