import { useState, useEffect } from 'react'
import { fetchPhysicalStats } from '../api/user'

export interface HeightWeightModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: { heightUnit: string; weightUnit: string; heightValue: number; weightValue: number }) => void;
}

/** Everything the HeightWeightModal screen does, without the markup, so each theme can draw it its own way. */
export function useHeightWeight({ open, onClose, onSave }: HeightWeightModalProps) {
  const [heightValue, setHeightValue] = useState<string>('');
  const [heightUnit, setHeightUnit] = useState<'cm' | 'ft'>('cm');
  const [weightValue, setWeightValue] = useState<string>('');
  const [weightUnit, setWeightUnit] = useState<'kg' | 'lb'>('kg');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch physical stats when modal opens
  useEffect(() => {
    if (open) {
      loadPhysicalStats();
    }
  }, [open]);

  const loadPhysicalStats = async () => {
    setIsLoading(true);
    try {
      const response = await fetchPhysicalStats();
      
      if (response.error) {
        setError(response.error.message);
        return;
      }
      
      if (response.stats) {
        // The API response might be structured as { stats: {...} } or the stats object directly
        const statsData = response.stats;
        
        // Extract the values, handling the case where the API response structure might be nested
        const heightCm = statsData.heightCm;
        const heightFt = statsData.heightFt;
        const weightKg = statsData.weightKg;
        const weightLb = statsData.weightLb;
        
        // Handle height - use heightCm if available, otherwise heightFt
        if (heightCm !== null && heightCm !== undefined) {
          setHeightValue(heightCm.toString());
          setHeightUnit('cm');
        } else if (heightFt !== null && heightFt !== undefined) {
          setHeightValue(heightFt.toString());
          setHeightUnit('ft');
        } else {
          // If both are null, reset to default or empty
          setHeightValue('');
          setHeightUnit('cm'); // default to cm
        }
        
        // Handle weight - use weightKg if available, otherwise weightLb
        if (weightKg !== null && weightKg !== undefined) {
          setWeightValue(weightKg.toString());
          setWeightUnit('kg');
        } else if (weightLb !== null && weightLb !== undefined) {
          setWeightValue(weightLb.toString());
          setWeightUnit('lb');
        } else {
          // If both are null, reset to default or empty
          setWeightValue('');
          setWeightUnit('kg'); // default to kg
        }
      } else {
        setHeightValue('');
        setWeightValue('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch physical stats');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate inputs
    if (!heightValue || !weightValue) {
      setError('Please fill in both height and weight values');
      return;
    }

    const heightNum = parseFloat(heightValue);
    const weightNum = parseFloat(weightValue);
    
    if (isNaN(heightNum) || isNaN(weightNum)) {
      setError('Please enter valid numbers for height and weight');
      return;
    }
    
    if (heightNum <= 0 || weightNum <= 0) {
      setError('Height and weight must be greater than 0');
      return;
    }

    setIsLoading(true);
    setError(null);
    
    try {
      await onSave({
        heightUnit,
        weightUnit,
        heightValue: heightNum,
        weightValue: weightNum
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save physical stats');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    heightValue,
    setHeightValue,
    heightUnit,
    setHeightUnit,
    weightValue,
    setWeightValue,
    weightUnit,
    setWeightUnit,
    isLoading,
    error,
    handleSubmit,
  }
}
