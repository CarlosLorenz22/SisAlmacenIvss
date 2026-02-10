import React from 'react';

interface PaginationProps {
  currentPage: number;
  lastPage: number;
  total?: number;
  perPage?: number;
  onPageChange: (page: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ currentPage, lastPage, onPageChange }) => {
  // Solo mostrar paginación si hay más de 1 página
  if (lastPage <= 1) {
    return null;
  }

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    
    // Siempre mostrar página 1
    pages.push(1);
    
    // Calcular rango de páginas a mostrar
    let startPage = Math.max(2, currentPage - 1);
    let endPage = Math.min(lastPage - 1, currentPage + 1);
    
    // Ajustar para mostrar más páginas cerca del inicio
    if (currentPage <= 4) {
      endPage = Math.min(lastPage - 1, 4);
    }
    
    // Ajustar para mostrar más páginas cerca del final
    if (currentPage >= lastPage - 3) {
      startPage = Math.max(2, lastPage - 3);
    }
    
    // Agregar ellipsis antes si es necesario
    if (startPage > 2) {
      pages.push('...');
    }
    
    // Agregar páginas del rango
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    // Agregar ellipsis después si es necesario
    if (endPage < lastPage - 1) {
      pages.push('...');
    }
    
    // Siempre mostrar última página si es diferente de 1
    if (lastPage > 1) {
      pages.push(lastPage);
    }
    
    return pages;
  };

  const pageNumbers = getPageNumbers();

  return (
    <div className="flex items-center justify-center gap-1">
      {/* Botón Prev */}
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`inline-flex items-center justify-center px-3 py-2 rounded-full text-sm font-medium transition-colors
          ${currentPage === 1 
            ? 'text-gray-400 cursor-not-allowed' 
            : 'text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20'
          }`}
      >
        ← Prev
      </button>

      {/* Números de página */}
      {pageNumbers.map((page, index) => (
        <React.Fragment key={index}>
          {page === '...' ? (
            <span className="px-2 py-1 text-gray-400">···</span>
          ) : (
            <button
              onClick={() => onPageChange(page as number)}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full text-sm font-medium transition-colors
                ${currentPage === page
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                }`}
            >
              {page}
            </button>
          )}
        </React.Fragment>
      ))}

      {/* Botón Next */}
      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === lastPage}
        className={`inline-flex items-center justify-center px-3 py-2 rounded-full text-sm font-medium transition-colors
          ${currentPage === lastPage 
            ? 'text-gray-400 cursor-not-allowed' 
            : 'text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20'
          }`}
      >
        Next →
      </button>
    </div>
  );
};

export default Pagination;
