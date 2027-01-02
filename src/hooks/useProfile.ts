import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/auth'
import { useUIStore } from '../store/ui'
import { fetchPreferredDepartment } from '../api/gender'
import { savePhysicalStats, fetchPhysicalStats, fetchUserById, removePhysicalStats } from '../api/user'
import { fetchAllAgeGroups, fetchUserAgeGroup, saveUserAgeGroup, removeUserAgeGroup } from '../api/ageGroup'
import { fetchAllFitAttributes, fetchUserFitAttributes, batchSaveFitAttributes } from '../api/fitAttributes'
import { fetchAllShoeSizes, fetchUserShoeSize, saveUserShoeSize, removeUserShoeSize, type ShoeSizeValue, type ShoeWidth } from '../api/shoeSize'
import type { AgeGroup } from '../api/ageGroup'
import type { FitAttribute, UserFitAttribute } from '../api/fitAttributes'
import { type ShoeSelection } from './useShoes'

/** Everything the ProfilePage screen does, without the markup, so each theme can draw it its own way. */
export function useProfile() {
  const user = useAuthStore(s => s.user)
  const [profileName, setProfileName] = useState<string>('')
  const [profileEmail, setProfileEmail] = useState<string>('')

  // Load user profile data from API
  useEffect(() => {
    const loadUserProfile = async () => {
      if (!user?.userId) {
        // Fallback to local user data if no userId
        const nameFromParts = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim()
        const emailId = user?.emailId || ''
        setProfileName(nameFromParts || 'User')
        setProfileEmail(emailId)
        return
      }

      try {
        const result = await fetchUserById(user.userId)
        if (result.user) {
          const nameFromParts = [result.user.firstName, result.user.lastName].filter(Boolean).join(' ').trim()
          const emailId = result.user.emailId || user.emailId || ''
          setProfileName(nameFromParts || 'User')
          setProfileEmail(emailId)
        } else {
          // Fallback to local user data on error
          const nameFromParts = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim()
          const emailId = user?.emailId || ''
          setProfileName(nameFromParts || 'User')
          setProfileEmail(emailId)
        }
      } catch (error) {
        console.error('Failed to load user profile:', error)
        // Fallback to local user data on error
        const nameFromParts = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim()
        const emailId = user?.emailId || ''
        setProfileName(nameFromParts || 'User')
        setProfileEmail(emailId)
      }
    }

    loadUserProfile()
  }, [user?.userId, user?.firstName, user?.lastName, user?.emailId])

  const [preferredDepartment, setPreferredDepartment] = useState<string | null>(null)
  
  // Height and weight state
  const [heightWeight, setHeightWeight] = useState<{ height: string; weight: string } | null>(null);
  const [heightWeightModalOpen, setHeightWeightModalOpen] = useState<boolean>(false);
  const [heightWeightClearOpen, setHeightWeightClearOpen] = useState<boolean>(false);

  // Age group state
  const [ageGroup, setAgeGroup] = useState<string | null>(null);
  const [ageGroupId, setAgeGroupId] = useState<string | null>(null);
  const [ageGroupModalOpen, setAgeGroupModalOpen] = useState<boolean>(false);
  const [ageGroupClearOpen, setAgeGroupClearOpen] = useState<boolean>(false);
  const [allAgeGroups, setAllAgeGroups] = useState<AgeGroup[]>([]);
  const [ageGroupsError, setAgeGroupsError] = useState<string | null>(null);

  // Fit attributes state
  const [allFitAttributes, setAllFitAttributes] = useState<FitAttribute[]>([]);
  const [userFitAttributes, setUserFitAttributes] = useState<UserFitAttribute[]>([]);
  const [fitAttributesLastUpdated, setFitAttributesLastUpdated] = useState<string | null>(null);
  const [fitAttributesModalOpen, setFitAttributesModalOpen] = useState<boolean>(false);
  const [fitAttributesModalCategory, setFitAttributesModalCategory] = useState<'womens' | 'mens'>('womens');
  const [fitAttributesClearOpen, setFitAttributesClearOpen] = useState<boolean>(false);
  const [fitAttributesLoading, setFitAttributesLoading] = useState<boolean>(false);
  const [userFitAttributesLoading, setUserFitAttributesLoading] = useState<boolean>(false);
  const [fitAttributesError, setFitAttributesError] = useState<string | null>(null);

  // Shoes state
  const [allShoeSizes, setAllShoeSizes] = useState<ShoeSizeValue[]>([]);
  const [shoeWidths, setShoeWidths] = useState<ShoeWidth[]>([]);
  const [shoesPreference, setShoesPreference] = useState<(ShoeSelection & { updatedAt: string | null }) | null>(null);
  const [shoesModalOpen, setShoesModalOpen] = useState<boolean>(false);
  const [shoeSizesLoading, setShoeSizesLoading] = useState<boolean>(false);
  const [shoeSizesError, setShoeSizesError] = useState<string | null>(null);
  const [shoesPreferenceLoading, setShoesPreferenceLoading] = useState<boolean>(false);
  const [shoesClearOpen, setShoesClearOpen] = useState<boolean>(false);

  // Loading states
  const [preferredDeptLoading, setPreferredDeptLoading] = useState<boolean>(false);
  const [heightWeightLoading, setHeightWeightLoading] = useState<boolean>(false);
  const [ageGroupLoading, setAgeGroupLoading] = useState<boolean>(false);
  const [ageGroupsLoading, setAgeGroupsLoading] = useState<boolean>(false);

  // Load preferred department when component mounts
  useEffect(() => {
    if (user?.userId) {
      loadPreferredDepartment();
      loadHeightWeightData();
      loadAgeGroupData();
      loadUserFitAttributes();
      loadShoeSizesData();
    }
  }, [user?.userId])

  // Load all age groups, fit attributes, and shoe sizes on component mount (only once)
  useEffect(() => {
    loadAllAgeGroups();
    loadAllFitAttributes();
    loadAllShoeSizes();
  }, [])

  const loadPreferredDepartment = async () => {
    if (!user?.userId) return
    
    setPreferredDeptLoading(true);
    try {
      const result = await fetchPreferredDepartment(user.userId)
      if (result.preference) {
        const { department, gender } = result.preference
        setPreferredDepartment(department ?? gender ?? null)
      }
    } catch (error) {
      console.error('Failed to load preferred department:', error)
    } finally {
      setPreferredDeptLoading(false);
    }
  }

  const loadHeightWeightData = async () => {
    if (!user?.userId) return;
    
    setHeightWeightLoading(true);
    try {
      const result = await fetchPhysicalStats();
      if (result.stats) {
        // Extract values based on the actual API response structure
        const stats = result.stats;
        
        // Determine height value and unit
        let heightValue, heightUnit;
        if (stats.heightCm !== null && stats.heightCm !== undefined) {
          heightValue = stats.heightCm;
          heightUnit = 'cm';
        } else if (stats.heightFt !== null && stats.heightFt !== undefined) {
          heightValue = stats.heightFt;
          heightUnit = 'ft';
        } else {
          heightValue = null;
          heightUnit = '';
        }
        
        // Determine weight value and unit
        let weightValue, weightUnit;
        if (stats.weightKg !== null && stats.weightKg !== undefined) {
          weightValue = stats.weightKg;
          weightUnit = 'kg';
        } else if (stats.weightLb !== null && stats.weightLb !== undefined) {
          weightValue = stats.weightLb;
          weightUnit = 'lb';
        } else {
          weightValue = null;
          weightUnit = '';
        }
        
        if (heightValue !== null && weightValue !== null) {
          setHeightWeight({
            height: `${heightValue} ${heightUnit}`,
            weight: `${weightValue} ${weightUnit}`
          });
        } else {
          setHeightWeight(null);
        }
      }
    } catch (error) {
      console.error('Failed to load height and weight data:', error);
    } finally {
      setHeightWeightLoading(false);
    }
  };

  const saveHeightWeightData = async (data: { heightUnit: string; weightUnit: string; heightValue: number; weightValue: number }) => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return;
    }

    setHeightWeightLoading(true);
    try {
      const result = await savePhysicalStats(user.userId, data);
      if (result.success) {
        setHeightWeight({
          height: `${data.heightValue} ${data.heightUnit}`,
          weight: `${data.weightValue} ${data.weightUnit}`
        });
        
        // Show success message
        try {
          const { openSuccessWithDuration } = await import('../store/ui').then(m => ({ 
            openSuccessWithDuration: m.useUIStore.getState().openSuccessWithDuration 
          }));
          openSuccessWithDuration('Height and weight saved successfully', 4000);
        } catch {}
        
        return true;
      } else {
        console.error('Failed to save physical stats:', result.error?.message);
        return false;
      }
    } catch (error) {
      console.error('Error saving physical stats:', error);
      return false;
    } finally {
      setHeightWeightLoading(false);
    }
  };

  const clearHeightWeightData = async (): Promise<boolean> => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return false;
    }

    setHeightWeightLoading(true);
    try {
      const result = await removePhysicalStats(user.userId);
      if (result.success) {
        setHeightWeight(null);
        return true;
      }

      console.error('Failed to clear height and weight:', result.error?.message);
      return false;
    } catch (error) {
      console.error('Error clearing height and weight:', error);
      return false;
    } finally {
      setHeightWeightLoading(false);
    }
  };

  const loadAllAgeGroups = async () => {
    setAgeGroupsLoading(true);
    setAgeGroupsError(null);
    try {
      const result = await fetchAllAgeGroups();
      if (result.ageGroups) {
        setAllAgeGroups(result.ageGroups);
      } else {
        setAgeGroupsError(result.error?.message || 'Failed to load age groups');
      }
    } catch (error) {
      console.error('Failed to load age groups:', error);
      setAgeGroupsError('Failed to load age groups');
    } finally {
      setAgeGroupsLoading(false);
    }
  };

  const loadAgeGroupData = async () => {
    if (!user?.userId) return;
    
    setAgeGroupLoading(true);
    try {
      const result = await fetchUserAgeGroup(user.userId);
      if (result.userAgeGroup?.ageGroup) {
        setAgeGroup(result.userAgeGroup.ageGroup.ageRange);
        setAgeGroupId(result.userAgeGroup.ageGroupId);
      } else {
        setAgeGroup(null);
        setAgeGroupId(null);
      }
    } catch (error) {
      console.error('Failed to load age group data:', error);
    } finally {
      setAgeGroupLoading(false);
    }
  };

  const saveAgeGroupData = async (ageGroupId: string) => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return false;
    }

    try {
      const result = await saveUserAgeGroup(user.userId, ageGroupId);
      if (result.userAgeGroup) {
        // Find the age group object to get the ageRange
        const selectedAgeGroup = allAgeGroups.find(ag => ag.id === ageGroupId);
        if (selectedAgeGroup) {
          setAgeGroup(selectedAgeGroup.ageRange);
          setAgeGroupId(ageGroupId);
        }
        
        // Show success message
        try {
          const { openSuccessWithDuration } = useUIStore.getState();
          openSuccessWithDuration(result.message || 'Age group saved successfully', 4000);
        } catch {}
        
        return true;
      } else {
        console.error('Failed to save age group:', result.error?.message);
        return false;
      }
    } catch (error) {
      console.error('Error saving age group:', error);
      return false;
    }
  };

  const clearAgeGroupData = async (): Promise<boolean> => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return false;
    }

    try {
      const result = await removeUserAgeGroup(user.userId);
      if (result.success) {
        setAgeGroup(null);
        setAgeGroupId(null);
        return true;
      } else {
        console.error('Failed to clear age group:', result.error?.message);
        return false;
      }
    } catch (error) {
      console.error('Error clearing age group:', error);
      return false;
    }
  };

  const loadAllFitAttributes = async () => {
    setFitAttributesLoading(true);
    setFitAttributesError(null);
    try {
      const result = await fetchAllFitAttributes();
      
      if (result.fitAttributes) {
        setAllFitAttributes(result.fitAttributes);
      } else {
        setFitAttributesError(result.error?.message || 'Failed to load fit attributes');
      }
    } catch (error) {
      console.error('Failed to load fit attributes:', error);
      setFitAttributesError('Failed to load fit attributes');
    } finally {
      setFitAttributesLoading(false);
    }
  };

  const loadUserFitAttributes = async () => {
    if (!user?.userId) return;
    
    setUserFitAttributesLoading(true);
    try {
      const result = await fetchUserFitAttributes(user.userId);
      if (result.userFitAttributes) {
        setUserFitAttributes(result.userFitAttributes);
        setFitAttributesLastUpdated(result.lastUpdated || null);
      } else {
        setUserFitAttributes([]);
        setFitAttributesLastUpdated(null);
      }
    } catch (error) {
      console.error('Failed to load user fit attributes:', error);
    } finally {
      setUserFitAttributesLoading(false);
    }
  };

  const saveFitAttributesData = async (attributes: Array<{ fitAttributeId: string; value: string }>) => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return false;
    }

    try {
      const result = await batchSaveFitAttributes(user.userId, attributes);
      if (result.success) {
        // Reload user fit attributes to get updated data
        await loadUserFitAttributes();
        
        // Show success message
        try {
          const { openSuccessWithDuration } = useUIStore.getState();
          openSuccessWithDuration(result.message || 'Fit attributes saved successfully', 4000);
        } catch {}
        
        return true;
      } else {
        console.error('Failed to save fit attributes:', result.error?.message);
        return false;
      }
    } catch (error) {
      console.error('Error saving fit attributes:', error);
      return false;
    }
  };

  const clearFitAttributesData = async (): Promise<boolean> => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return false;
    }

    try {
      const { removeAllFitAttributes } = await import('../api/fitAttributes');
      const result = await removeAllFitAttributes(user.userId);
      if (result.success) {
        setUserFitAttributes([]);
        setFitAttributesLastUpdated(null);
        return true;
      } else {
        console.error('Failed to clear fit attributes:', result.error?.message);
        return false;
      }
    } catch (error) {
      console.error('Error clearing fit attributes:', error);
      return false;
    }
  };

  // Shoe size functions
  const loadAllShoeSizes = async () => {
    setShoeSizesLoading(true);
    setShoeSizesError(null);
    try {
      const result = await fetchAllShoeSizes();
      if (result.error) {
        setAllShoeSizes([]);
        setShoeWidths([]);
        setShoeSizesError(result.error.message || 'Failed to load shoe sizes');
        return;
      }
      setAllShoeSizes(result.shoeSizes ?? []);
      setShoeWidths(result.widths ?? []);
    } catch (error) {
      console.error('Failed to load shoe sizes:', error);
      setAllShoeSizes([]);
      setShoeWidths([]);
      setShoeSizesError('Failed to load shoe sizes');
    } finally {
      setShoeSizesLoading(false);
    }
  };

  const loadShoeSizesData = async () => {
    if (!user?.userId) return;
    
    setShoesPreferenceLoading(true);
    try {
      const result = await fetchUserShoeSize(user.userId);
      if (result.userShoeSize) {
        setShoesPreference({
          size: result.userShoeSize.size,
          width: result.userShoeSize.width,
          updatedAt: result.userShoeSize.updated_at || result.userShoeSize.created_at || null
        });
      } else {
        setShoesPreference(null);
      }
    } catch (error) {
      console.error('Failed to load shoe size:', error);
    } finally {
      setShoesPreferenceLoading(false);
    }
  };

  const saveShoeSize = async (selection: ShoeSelection) => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return;
    }

    setShoesPreferenceLoading(true);
    try {
      const result = await saveUserShoeSize(user.userId, selection.size, selection.width);
      if (result.userShoeSize) {
        setShoesPreference({
          size: result.userShoeSize.size,
          width: result.userShoeSize.width,
          updatedAt: result.userShoeSize.updated_at || result.userShoeSize.created_at || null
        });
        setShoesModalOpen(false);
        
        // Show success message
        try {
          const { openSuccessWithDuration } = useUIStore.getState();
          openSuccessWithDuration(result.message || 'Shoe size saved successfully', 4000);
        } catch {}
      } else {
        console.error('Failed to save shoe size:', result.error?.message);
      }
    } catch (error) {
      console.error('Error saving shoe size:', error);
    } finally {
      setShoesPreferenceLoading(false);
    }
  };

  const clearShoeSize = async (): Promise<boolean> => {
    if (!user?.userId) {
      console.error('User not authenticated');
      return false;
    }

    setShoesPreferenceLoading(true);
    try {
      const result = await removeUserShoeSize(user.userId);
      if (result.success) {
        setShoesPreference(null);
        
        // Show success message
        try {
          const { openSuccessWithDuration } = useUIStore.getState();
          openSuccessWithDuration(result.message || 'Shoe size removed successfully', 4000);
        } catch {}
        return true;
      } else {
        console.error('Failed to remove shoe size:', result.error?.message);
        return false;
      }
    } catch (error) {
      console.error('Error removing shoe size:', error);
      return false;
    } finally {
      setShoesPreferenceLoading(false);
    }
    return false;
  };

  return {
    profileName,
    profileEmail,
    preferredDepartment,
    setPreferredDepartment,
    heightWeight,
    heightWeightModalOpen,
    setHeightWeightModalOpen,
    heightWeightClearOpen,
    setHeightWeightClearOpen,
    ageGroup,
    ageGroupId,
    ageGroupModalOpen,
    setAgeGroupModalOpen,
    ageGroupClearOpen,
    setAgeGroupClearOpen,
    allAgeGroups,
    ageGroupsError,
    allFitAttributes,
    userFitAttributes,
    fitAttributesLastUpdated,
    fitAttributesModalOpen,
    setFitAttributesModalOpen,
    fitAttributesModalCategory,
    setFitAttributesModalCategory,
    fitAttributesClearOpen,
    setFitAttributesClearOpen,
    fitAttributesLoading,
    userFitAttributesLoading,
    fitAttributesError,
    allShoeSizes,
    shoeWidths,
    shoesPreference,
    shoesModalOpen,
    setShoesModalOpen,
    shoeSizesLoading,
    shoeSizesError,
    shoesPreferenceLoading,
    shoesClearOpen,
    setShoesClearOpen,
    preferredDeptLoading,
    heightWeightLoading,
    ageGroupLoading,
    ageGroupsLoading,
    saveHeightWeightData,
    clearHeightWeightData,
    saveAgeGroupData,
    clearAgeGroupData,
    saveFitAttributesData,
    clearFitAttributesData,
    saveShoeSize,
    clearShoeSize,
  }
}
