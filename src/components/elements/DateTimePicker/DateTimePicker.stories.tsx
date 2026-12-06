import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { expect, fireEvent, userEvent, within } from 'storybook/test';
import { DateTimePicker } from './DateTimePicker';

const meta = {
	component: DateTimePicker,
	tags: ['autodocs'],
	argTypes: {
		id: {
			control: false,
		},
		value: {
			control: false,
		},
		inputSize: {
			control: 'inline-radio',
			options: ['sm', 'md', 'lg'],
		},
		withSeconds: {
			control: 'boolean',
		},
		startMonth: {
			control: 'date',
		},
		endMonth: {
			control: 'date',
		},
	},
	args: {
		id: 'datetime',
		label: '日時',
	},
} satisfies Meta<typeof DateTimePicker>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => {
		const [date, setDate] = useState<Date>();
		const { t } = useTranslation('example');

		return (
			<DateTimePicker
				{...args}
				label={args.label === '日付' ? t('story.labels.date') : args.label}
				value={date}
				onChange={setDate}
			/>
		);
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		// 日付を選択
		await userEvent.click(canvas.getByRole('button', { name: '日時' }));

		const calendar = document.body.querySelector('[data-slot="calendar"]');
		await expect(calendar).toBeInTheDocument();

		const dateButton = Array.from(
			calendar?.querySelectorAll<HTMLButtonElement>('button[data-day]') ?? [],
		).find((button) => !button.closest('[data-outside="true"]'));
		if (!dateButton) throw new Error('Calendar did not render any day buttons');
		await userEvent.click(dateButton);

		// 時刻を入力（日付選択後は既定の 00:00 が入っている）
		const timeInput = canvas.getByLabelText('日時 - time');
		await expect(timeInput).toHaveValue('00:00');

		fireEvent.change(timeInput, { target: { value: '10:30' } });
		await expect(timeInput).toHaveValue('10:30');
	},
};

export const WithSeconds: Story = {
	args: {
		withSeconds: true,
	},
	render: (args) => {
		const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 6, 10, 30, 15));

		return <DateTimePicker {...args} value={date} onChange={setDate} />;
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const timeInput = canvas.getByLabelText('日時 - time');
		await expect(timeInput).toHaveValue('10:30:15');
	},
};

export const ClearValue: Story = {
	render: (args) => {
		const [date, setDate] = useState<Date | undefined>(new Date(2026, 11, 6, 10, 30));

		return <DateTimePicker {...args} value={date} onChange={setDate} />;
	},
	play: async ({ canvasElement }) => {
		const canvas = within(canvasElement);
		const timeInput = canvas.getByLabelText('日時 - time');
		await expect(timeInput).toHaveValue('10:30');

		await userEvent.click(canvas.getByRole('button', { name: '入力をクリア' }));
		await expect(timeInput).toHaveValue('');
	},
};

export const Required: Story = {
	args: {
		required: true,
	},
	render: (args) => {
		const [date, setDate] = useState<Date>();
		return <DateTimePicker {...args} value={date} onChange={setDate} />;
	},
};

export const WithError: Story = {
	args: {
		error: '日時を選択してください',
	},
	render: (args) => {
		const [date, setDate] = useState<Date>();
		return <DateTimePicker {...args} value={date} onChange={setDate} />;
	},
};

export const ReadOnly: Story = {
	args: {
		readOnly: true,
		description: '確定済みのため変更できません',
	},
	render: (args) => <DateTimePicker {...args} value={new Date(2026, 11, 6, 10, 30)} />,
};
