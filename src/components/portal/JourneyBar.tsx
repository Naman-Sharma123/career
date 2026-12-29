'use client';

export interface JourneyStepState {
  profile: boolean;
  resume: boolean;
  ats: boolean;
  discover: boolean;
  applied: boolean;
}

export default function JourneyBar(_props: {
  completed?: JourneyStepState;
  activeKey?: 'profile' | 'resume' | 'ats' | 'discover' | 'applied';
}) {
  return null;
}
