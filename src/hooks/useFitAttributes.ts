import { useState, useEffect } from 'react'
import type { FitAttribute, UserFitAttribute } from '../api/fitAttributes'

export interface FitAttributesModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (attributes: Array<{ fitAttributeId: string; value: string }>) => Promise<boolean>;
  category: 'mens' | 'womens';
  fitAttributes: FitAttribute[];
  currentValues?: UserFitAttribute[];
  loading?: boolean;
  error?: string | null;
}

export type AttributeValues = {
  [fitAttributeId: string]: string;
};

/** Everything the FitAttributesModal screen does, without the markup, so each theme can draw it its own way. */
export function useFitAttributes({ 
  open, 
  onClose, 
  onSave, 
  category,
  fitAttributes,
  currentValues = [],
}: FitAttributesModalProps) {
  const [selectedValues, setSelectedValues] = useState<AttributeValues>({});
  const [isSaving, setIsSaving] = useState(false);

  // Initialize with current values when modal opens
  useEffect(() => {
    if (open && currentValues.length > 0) {
      const initialValues: AttributeValues = {};
      currentValues.forEach(userAttr => {
        if (userAttr.fitAttributeId) {
          initialValues[userAttr.fitAttributeId] = userAttr.value;
        }
      });
      setSelectedValues(initialValues);
    } else if (open) {
      setSelectedValues({});
    }
  }, [open, currentValues]);

  // Filter fit attributes for the current category
  const categoryAttributes = fitAttributes.filter(attr => attr.category === category);
  
  // Sort by display order
  const sortedAttributes = [...categoryAttributes].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleValueChange = (fitAttributeId: string, value: string) => {
    setSelectedValues(prev => ({
      ...prev,
      [fitAttributeId]: value
    }));
  };

  const handleSave = async () => {
    // Convert selectedValues to array format expected by API
    const attributesArray = Object.entries(selectedValues)
      .filter((entry) => entry[1]) // Only include attributes with values
      .map(([fitAttributeId, value]) => ({
        fitAttributeId,
        value
      }));

    if (attributesArray.length === 0) {
      // If no values selected, just close modal
      onClose();
      return;
    }

    setIsSaving(true);
    try {
      const success = await onSave(attributesArray);
      if (success) {
        onClose();
      }
    } finally {
      setIsSaving(false);
    }
  };

  // Check if any values have changed
  const hasChanges = () => {
    const currentValuesMap: AttributeValues = {};
    currentValues.forEach(userAttr => {
      if (userAttr.fitAttributeId) {
        currentValuesMap[userAttr.fitAttributeId] = userAttr.value;
      }
    });

    // Check if any selected value differs from current
    for (const [fitAttrId, value] of Object.entries(selectedValues)) {
      if (value && currentValuesMap[fitAttrId] !== value) {
        return true;
      }
    }

    // Check if any current value is not in selected (i.e., was cleared)
    for (const [fitAttrId, value] of Object.entries(currentValuesMap)) {
      if (value && selectedValues[fitAttrId] !== value) {
        return true;
      }
    }

    return false;
  };

  const isDirty = hasChanges();

  const options = ['Narrow', 'Average', 'Wide'];

  return {
    selectedValues,
    isSaving,
    sortedAttributes,
    handleValueChange,
    handleSave,
    isDirty,
    options,
  }
}
