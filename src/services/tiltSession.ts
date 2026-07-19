import { TiltInputService } from './tiltInputService';

let pending: TiltInputService | null = null;

export function handOffTiltService(service: TiltInputService) {
  pending = service;
}

export function takeTiltService(): TiltInputService {
  if (!pending) {
    throw new Error('No tilt service handed off');
  }
  const s = pending;
  pending = null;
  return s;
}
