import React from 'react';

interface FieldErrorProps {
  msg: string;
}

export default function FieldError({ msg }: FieldErrorProps) {
  return (
    <p className="text-xs text-violet-400 mt-1" role="alert">
      {msg}
    </p>
  );
}
