'use client';

import { useEffect, useState } from 'react';
import ReactDatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { getDate, saveDate } from '@/lib/cookies';
import { format } from 'date-fns';

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date | null) => void;
}

export default function DatePicker({ value, onChange }: DatePickerProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(value);

  useEffect(() => {
    // Load from cookie on mount
    const savedDate = getDate();
    if (savedDate && !value) {
      const date = new Date(savedDate);
      if (!isNaN(date.getTime())) {
        setSelectedDate(date);
        onChange(date);
      }
    }
  }, []);

  const handleChange = (date: Date | null) => {
    setSelectedDate(date);
    if (date) {
      const dateString = format(date, 'yyyy-MM-dd');
      saveDate(dateString);
    }
    onChange(date);
  };

  return (
    <div className="w-full">
      <label htmlFor="date-picker" className="block text-sm font-medium text-gray-700 mb-2">
        Upphafsdagur
      </label>
      <ReactDatePicker
        id="date-picker"
        selected={selectedDate}
        onChange={handleChange}
        dateFormat="yyyy-MM-dd"
        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        placeholderText="Veldu dagsetningu"
        maxDate={new Date()}
      />
    </div>
  );
}

