import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useShirtReward, SHIRT_SIZES, ShirtClaimData } from '@/hooks/useShirtReward';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const formSchema = z.object({
  shirt_size: z.string().min(1, 'Please select a size'),
  shipping_name: z.string().min(2, 'Name is required'),
  shipping_address: z.string().min(5, 'Address is required'),
  shipping_city: z.string().min(2, 'City is required'),
  shipping_state: z.string().min(2, 'State is required'),
  shipping_zip: z.string().min(5, 'ZIP code is required'),
});

type FormData = z.infer<typeof formSchema>;

interface ShirtClaimFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function ShirtClaimForm({ onSuccess, onCancel }: ShirtClaimFormProps) {
  const { claimReward, claiming } = useShirtReward();
  const [selectedSize, setSelectedSize] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      shirt_size: '',
      shipping_name: '',
      shipping_address: '',
      shipping_city: '',
      shipping_state: '',
      shipping_zip: '',
    },
  });

  const onSubmit = async (data: FormData) => {
    const success = await claimReward(data as ShirtClaimData);
    
    if (success) {
      toast.success('Your free shirt has been claimed!');
      onSuccess();
    } else {
      toast.error('Failed to claim shirt. Please try again.');
    }
  };

  const handleSizeChange = (value: string) => {
    setSelectedSize(value);
    setValue('shirt_size', value);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-left">
      <div className="space-y-2">
        <Label htmlFor="shirt_size">Shirt Size</Label>
        <Select value={selectedSize} onValueChange={handleSizeChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select size" />
          </SelectTrigger>
          <SelectContent>
            {SHIRT_SIZES.map(size => (
              <SelectItem key={size} value={size}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.shirt_size && (
          <p className="text-sm text-destructive">{errors.shirt_size.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="shipping_name">Full Name</Label>
        <Input
          id="shipping_name"
          placeholder="John Doe"
          {...register('shipping_name')}
        />
        {errors.shipping_name && (
          <p className="text-sm text-destructive">{errors.shipping_name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="shipping_address">Street Address</Label>
        <Input
          id="shipping_address"
          placeholder="123 Main St"
          {...register('shipping_address')}
        />
        {errors.shipping_address && (
          <p className="text-sm text-destructive">{errors.shipping_address.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="shipping_city">City</Label>
          <Input
            id="shipping_city"
            placeholder="Los Angeles"
            {...register('shipping_city')}
          />
          {errors.shipping_city && (
            <p className="text-sm text-destructive">{errors.shipping_city.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="shipping_state">State</Label>
          <Input
            id="shipping_state"
            placeholder="CA"
            {...register('shipping_state')}
          />
          {errors.shipping_state && (
            <p className="text-sm text-destructive">{errors.shipping_state.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shipping_zip">ZIP Code</Label>
        <Input
          id="shipping_zip"
          placeholder="90001"
          {...register('shipping_zip')}
        />
        {errors.shipping_zip && (
          <p className="text-sm text-destructive">{errors.shipping_zip.message}</p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          className="flex-1"
          disabled={claiming}
        >
          Cancel
        </Button>
        <Button type="submit" className="flex-1" disabled={claiming}>
          {claiming ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Claiming...
            </>
          ) : (
            'Claim Shirt'
          )}
        </Button>
      </div>
    </form>
  );
}
