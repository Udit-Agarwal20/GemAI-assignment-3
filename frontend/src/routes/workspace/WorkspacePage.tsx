import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';

export default function WorkspacePage() {
  const { activeWorkspaceId } = useAppSelector(s => s.ui);
  return <Navigate to={activeWorkspaceId ? '/workspace' : '/workspace'} replace />;
}

