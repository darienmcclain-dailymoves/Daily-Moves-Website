import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export interface ShirtReward {
  id: string;
  user_id: string;
  claimed_at: string;
  shirt_size: string;
  shipping_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country: string;
  status: 'pending' | 'shipped' | 'delivered';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShirtClaimData {
  shirt_size: string;
  shipping_name: string;
  shipping_address: string;
  shipping_city: string;
  shipping_state: string;
  shipping_zip: string;
  shipping_country?: string;
}

export const SHIRT_SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;

export function useShirtReward() {
  const [reward, setReward] = useState<ShirtReward | null>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const { user } = useAuth();

  const fetchReward = useCallback(async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('shirt_rewards')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setReward(data as unknown as ShirtReward | null);
    } catch (error) {
      console.error('Error fetching shirt reward:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const claimReward = async (data: ShirtClaimData): Promise<boolean> => {
    if (!user?.id || reward) return false;

    setClaiming(true);
    try {
      const { error } = await supabase
        .from('shirt_rewards')
        .insert({
          user_id: user.id,
          ...data,
          shipping_country: data.shipping_country || 'USA',
        });

      if (error) throw error;

      await fetchReward();
      return true;
    } catch (error) {
      console.error('Error claiming shirt reward:', error);
      return false;
    } finally {
      setClaiming(false);
    }
  };

  const canClaim = !reward && !loading;
  const hasClaimed = !!reward;

  useEffect(() => {
    fetchReward();
  }, [fetchReward]);

  return {
    reward,
    loading,
    claiming,
    canClaim,
    hasClaimed,
    claimReward,
    refetch: fetchReward,
  };
}
