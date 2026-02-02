import React, { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function SmartFormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  onBlur,
  error,
  validation,
  suggestions = [],
  showSuggestions = false,
  placeholder,
  disabled = false,
  required = false
}) {
  const [isFocused, setIsFocused] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [showSuggestionList, setShowSuggestionList] = useState(false);

  const validateField = useCallback(async () => {
    if (!validation || !value) return;

    const result = await validation(value);
    setValidationResult(result);
    return result;
  }, [validation, value]);

  const handleBlur = async () => {
    setIsFocused(false);
    await validateField();
    onBlur?.();
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (suggestions?.length > 0) {
      setShowSuggestionList(true);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    onChange?.({ target: { value: suggestion } });
    setShowSuggestionList(false);
  };

  const isValid = validationResult?.valid && value;
  const isInvalid = validationResult?.valid === false;

  return (
    <motion.div className="space-y-2">
      {label && (
        <Label className={required ? 'after:content-["*"] after:ml-0.5 after:text-red-500' : ''}>
          {label}
        </Label>
      )}

      <div className="relative">
        <Input
          type={type}
          name={name}
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          disabled={disabled}
          className={`transition-all ${
            isValid ? 'border-green-500 focus:ring-green-500' : ''
          } ${
            isInvalid ? 'border-red-500 focus:ring-red-500' : ''
          } ${
            error ? 'border-red-500 focus:ring-red-500' : ''
          }`}
        />

        {isValid && (
          <CheckCircle2 className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-green-500" />
        )}

        {isInvalid || error && (
          <AlertCircle className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-red-500" />
        )}
      </div>

      {/* Suggestions */}
      <AnimatePresence>
        {showSuggestionList && suggestions?.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-10 w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg"
          >
            {suggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(suggestion)}
                className="w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error message */}
      <AnimatePresence>
        {(error || validationResult?.message) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="text-sm text-red-600 dark:text-red-400"
          >
            {error || validationResult.message}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}