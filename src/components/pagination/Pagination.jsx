import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Pagination({ 
  currentPage = 1, 
  totalPages = 1, 
  onPageChange,
  maxVisible = 5
}) {
  const pages = [];
  const half = Math.floor(maxVisible / 2);
  let start = Math.max(1, currentPage - half);
  let end = Math.min(totalPages, start + maxVisible - 1);

  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <motion.div className="flex items-center justify-center gap-2">
      <Button
        onClick={() => onPageChange?.(currentPage - 1)}
        disabled={currentPage === 1}
        variant="outline"
        size="icon"
      >
        <ChevronLeft className="w-4 h-4" />
      </Button>

      {start > 1 && (
        <>
          <Button
            onClick={() => onPageChange?.(1)}
            variant="outline"
            size="sm"
          >
            1
          </Button>
          {start > 2 && <span className="px-2">...</span>}
        </>
      )}

      {pages.map(page => (
        <Button
          key={page}
          onClick={() => onPageChange?.(page)}
          variant={page === currentPage ? 'default' : 'outline'}
          size="sm"
        >
          {page}
        </Button>
      ))}

      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="px-2">...</span>}
          <Button
            onClick={() => onPageChange?.(totalPages)}
            variant="outline"
            size="sm"
          >
            {totalPages}
          </Button>
        </>
      )}

      <Button
        onClick={() => onPageChange?.(currentPage + 1)}
        disabled={currentPage === totalPages}
        variant="outline"
        size="icon"
      >
        <ChevronRight className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}