import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import { DataForm } from './ui';

test('los formularios convierten los identificadores numéricos y conservan los datos del usuario', () => {
  const save = vi.fn().mockResolvedValue(null);
  render(<DataForm fields={[
    { key: 'idPaciente', label: 'Paciente', type: 'number', required: true, options: [{ value: 5, text: 'Ana López' }] },
    { key: 'documento', label: 'Documento', required: true },
  ]} submit={save} />);
  fireEvent.change(screen.getByLabelText('Paciente'), { target: { value: '5' } });
  fireEvent.change(screen.getByLabelText('Documento'), { target: { value: '00123456' } });
  fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));
  expect(save).toHaveBeenCalledWith({ idPaciente: 5, documento: '00123456' });
});
