import React from 'react';

interface TableColumn {
  title: string;
  dataIndex: string;
  key: string;
  className?: string;
  render?: (value: any, record: any, index: number) => React.ReactNode;
  width?: string;
  maxWidth?: string;
  ellipsis?: boolean;
  mono?: boolean; // 是否使用等宽字体
}

interface CustomTableProps {
  columns: TableColumn[];
  dataSource: any[];
  className?: string;
  rowKey?: string | ((record: any, index: number) => string);
}

const CustomTable: React.FC<CustomTableProps> = ({
  columns,
  dataSource,
  className = '',
  rowKey = 'id'
}) => {
  const getRowKey = (record: any, index: number) => {
    if (typeof rowKey === 'function') {
      return rowKey(record, index);
    }
    return record[rowKey] || index;
  };

  const renderCell = (column: TableColumn, record: any, index: number) => {
    const value = record[column.dataIndex];
    let cellContent;
    
    if (column.render) {
      cellContent = column.render(value, record, index);
    } else {

      // 默认渲染逻辑
      cellContent = value !== undefined && value !== null ? String(value) : '';
    }
    const cellClassName = `py-2 px-4 ${
      column.mono ? 'font-mono' : ''
    } ${
      column.maxWidth ? `max-w-[${column.maxWidth}]` : 'max-w-[300px]'
    } ${
      column.ellipsis !== false ? 'truncate' : ''
    }`;

    return (
      <td 
        key={column.key} 
        className={cellClassName}
        title={column.render ? (value !== undefined && value !== null ? String(value) : undefined) : (column.ellipsis !== false ? cellContent : undefined)}
      >
        {cellContent}
      </td>
    );
  };

  return (
    <div className={`overflow-x-auto overflow-y-auto max-h-[350px] ${className}`}>
      <table className="w-full text-left min-w-max">
        <thead>
          <tr className="border-b border-slate-100 text-xs text-slate-500">
            {columns.map(column => (
              <th 
                key={column.key} 
                className={`pb-2 font-medium px-4 ${
                  column.width ? `w-[${column.width}]` : ''
                } ${column.className || ''}`}
              >
                {column.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="text-xs text-slate-700">
          {dataSource.map((record, index) => (
            <tr key={getRowKey(record, index)} className="border-b border-slate-50 last:border-0">
              {columns.map(column => renderCell(column, record, index))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CustomTable;