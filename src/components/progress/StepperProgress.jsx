import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

export default function StepperProgress({ 
  steps = [],
  currentStep = 0,
  onStepClick
}) {
  return (
    <div className="space-y-6">
      {/* Progress line */}
      <div className="flex items-center justify-between">
        {steps.map((step, idx) => {
          const isCompleted = idx < currentStep;
          const isCurrent = idx === currentStep;

          return (
            <React.Fragment key={idx}>
              {/* Circle */}
              <motion.button
                onClick={() => onStepClick?.(idx)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className={`relative z-10 w-10 h-10 rounded-full font-medium text-sm transition-all ${
                  isCompleted
                    ? 'bg-green-600 text-white'
                    : isCurrent
                    ? 'bg-purple-600 text-white ring-4 ring-purple-200 dark:ring-purple-900'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5 mx-auto" />
                ) : (
                  idx + 1
                )}
              </motion.button>

              {/* Connector line */}
              {idx < steps.length - 1 && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isCompleted ? 1 : 0 }}
                  transition={{ duration: 0.3 }}
                  className={`flex-1 h-1 mx-2 ${
                    isCompleted ? 'bg-green-600' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                  style={{ transformOrigin: 'left' }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Labels */}
      <div className="flex justify-between text-sm">
        {steps.map((step, idx) => (
          <span
            key={idx}
            className={`text-center font-medium ${
              idx === currentStep
                ? 'text-purple-600 dark:text-purple-400'
                : 'text-gray-600 dark:text-gray-400'
            }`}
          >
            {step}
          </span>
        ))}
      </div>
    </div>
  );
}