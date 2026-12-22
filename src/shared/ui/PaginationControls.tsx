import React from 'react';
import type { PageSize } from '../../services/pagination';
import TablePagination from './TablePagination';

interface PaginationControlsProps {
  page: number;
  pageSize: PageSize;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
  itemLabel?: string;
  className?: string;
}

const PaginationControls: React.FC<PaginationControlsProps> = ({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  itemLabel = 'data',
  className = '',
}) => (
  <TablePagination
    currentPage={page}
    totalItems={total}
    itemsPerPage={pageSize}
    onPageChange={onPageChange}
    onItemsPerPageChange={onPageSizeChange}
    label={itemLabel}
    className={className}
  />
);

export default PaginationControls;
