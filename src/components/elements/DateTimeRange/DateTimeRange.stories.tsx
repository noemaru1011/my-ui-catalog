import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { expect, userEvent, within } from 'storybook/test';
import { DateTimeRange } from './DateTimeRange';

const meta = {
    component: DateTimeRange,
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
        numberOfMonths: {
            control: { type: 'number', min: 1, max: 3 },
        },
        startMonth: {
            control: 'date',
        },
        endMonth: {
            control: 'date',
        },
    },
    args: {
        id: 'datetime-range',
        label: '日時範囲',
    },
} satisfies Meta<typeof DateTimeRange>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    render: (args) => {
        const [range, setRange] = useState<DateRange | undefined>();
        const { t } = useTranslation('example');

        return (
            <DateTimeRange
                {...args}
                label={args.label === '日時' ? t('story.labels.date') : args.label}
                value={range}
                onChange={setRange}
            />
        );
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        // 範囲を選択
        await userEvent.click(canvas.getByRole('button', { name: '日時範囲' }));

        const getCalendar = () => document.body.querySelector('[data-slot="calendar"]');
        const calendar = getCalendar();
        await expect(calendar).toBeInTheDocument();

        const getInMonthDayButtons = () =>
            Array.from(
                getCalendar()?.querySelectorAll<HTMLButtonElement>('button[data-day]') ?? [],
            ).filter((button) => !button.closest('[data-outside="true"]'));
        let dayButtons = getInMonthDayButtons();
        if (dayButtons.length < 3) {
            throw new Error('Calendar did not render enough day buttons');
        }
        await userEvent.click(dayButtons[0]);
        dayButtons = getInMonthDayButtons();
        await userEvent.click(dayButtons[2]);

        // 範囲選択直後は開始・終了とも 00:00
        const startTime = canvas.getByLabelText('日時範囲 - start time');
        const endTime = canvas.getByLabelText('日時範囲 - end time');
        await expect(startTime).toHaveValue('00:00');
        await expect(endTime).toHaveValue('00:00');
    },
};

export const WithSeconds: Story = {
    args: {
        withSeconds: true,
    },
    render: (args) => {
        const [range, setRange] = useState<DateRange | undefined>({
            from: new Date(2026, 11, 6, 10, 30, 15),
            to: new Date(2026, 11, 8, 18, 45, 30),
        });

        return <DateTimeRange {...args} value={range} onChange={setRange} />;
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(canvas.getByLabelText('日時範囲 - start time')).toHaveValue('10:30:15');
        await expect(canvas.getByLabelText('日時範囲 - end time')).toHaveValue('18:45:30');
    },
};

export const ClearValue: Story = {
    render: (args) => {
        const [range, setRange] = useState<DateRange | undefined>({
            from: new Date(2026, 11, 6, 10, 30),
            to: new Date(2026, 11, 8, 18, 45),
        });

        return <DateTimeRange {...args} value={range} onChange={setRange} />;
    },
    play: async ({ canvasElement }) => {
        const canvas = within(canvasElement);
        await expect(canvas.getByLabelText('日時範囲 - start time')).toHaveValue('10:30');

        await userEvent.click(canvas.getByRole('button', { name: '入力をクリア' }));

        await expect(canvas.getByLabelText('日時範囲 - start time')).toHaveValue('');
        await expect(canvas.getByLabelText('日時範囲 - end time')).toHaveValue('');
    },
};

export const SingleMonth: Story = {
    args: {
        numberOfMonths: 1,
    },
    render: (args) => {
        const [range, setRange] = useState<DateRange | undefined>();
        return <DateTimeRange {...args} value={range} onChange={setRange} />;
    },
};

export const Required: Story = {
    args: {
        required: true,
    },
    render: (args) => {
        const [range, setRange] = useState<DateRange | undefined>();
        return <DateTimeRange {...args} value={range} onChange={setRange} />;
    },
};

export const WithError: Story = {
    args: {
        error: '日時範囲を選択してください',
    },
    render: (args) => {
        const [range, setRange] = useState<DateRange | undefined>();
        return <DateTimeRange {...args} value={range} onChange={setRange} />;
    },
};

export const ReadOnly: Story = {
    args: {
        readOnly: true,
        description: '確定済みのため変更できません',
    },
    render: (args) => (
        <DateTimeRange
            {...args}
            value={{
                from: new Date(2026, 11, 6, 10, 30),
                to: new Date(2026, 11, 8, 18, 45),
            }}
        />
    ),
};