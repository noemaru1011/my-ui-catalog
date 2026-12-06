import { format } from 'date-fns';
import { X } from 'lucide-react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Badge } from '../../ui/badge';

type DateTimePickerProps = {
	/** idは指定しなかった場合、自動採番。日付ボタンのidになり、時刻入力には `${id}-time` が付く。 */
	id?: string;
	label: string;
	value?: Date;
	onChange?: (date: Date | undefined) => void;
	/** カレンダーで選択できる最初の月。 */
	startMonth?: Date;
	/** カレンダーで選択できる最後の月。 */
	endMonth?: Date;
	/** 秒まで入力できるようにするか。デフォルトは分まで。 */
	withSeconds?: boolean;
	/** 編集不可の理由などを記載。 */
	description?: string;
	error?: string;
	required?: boolean;
	/** disabledはアクセシビリティの観点で使わない、readonlyも極力使用せず、表示できるか検討する。 */
	readOnly?: boolean;
	inputSize?: 'sm' | 'md' | 'lg';
};

export function DateTimePicker({
	id,
	label,
	value,
	onChange,
	startMonth = new Date(1900, 0),
	endMonth = new Date(2100, 11),
	withSeconds = false,
	description,
	error,
	required = false,
	readOnly = false,
	inputSize = 'md',
}: DateTimePickerProps) {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const timeInputId = `${inputId}-time`;
	const [open, setOpen] = useState(false);
	const { t } = useTranslation();

	const sizeClass = {
		sm: 'h-7',
		md: 'h-8',
		lg: 'h-10',
	}[inputSize];

	const timeFormat = withSeconds ? 'HH:mm:ss' : 'HH:mm';

	/** カレンダーで日付を選んだとき。既存の時刻を引き継ぐ。 */
	const handleDateSelect = (selected: Date | undefined) => {
		if (!selected) {
			onChange?.(undefined);
			return;
		}
		const next = new Date(selected);
		next.setHours(value?.getHours() ?? 0, value?.getMinutes() ?? 0, value?.getSeconds() ?? 0, 0);
		onChange?.(next);
		setOpen(false);
	};

	/** 時刻入力が変わったとき。日付が未選択なら何もしない。 */
	const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!value || !e.target.value) return;
		const [hours = 0, minutes = 0, seconds = 0] = e.target.value.split(':').map(Number);
		const next = new Date(value);
		next.setHours(hours, minutes, seconds, 0);
		onChange?.(next);
	};

	return (
		<Field data-invalid={!!error}>
			<FieldLabel htmlFor={inputId}>
				{label}
				{required && <span className="text-destructive">*</span>}
				{readOnly && <Badge variant="outline">{t('notEditable')}</Badge>}
			</FieldLabel>

			{description && <FieldDescription>{description}</FieldDescription>}

			<div className="flex items-center gap-2">
				{/* 日付 */}
				<div className="relative flex-1">
					<Popover open={open} onOpenChange={setOpen}>
						<PopoverTrigger
							render={
								<Button
									id={inputId}
									variant="outline"
									disabled={readOnly}
									aria-invalid={!!error}
									className={cn(
										'w-full justify-start font-normal',
										sizeClass,
										!value && 'text-muted-foreground',
										value && !readOnly && 'pr-9',
										readOnly && 'border-dashed',
									)}
								>
									{value ? format(value, 'yyyy/MM/dd') : t('datePickerPlaceholder')}
								</Button>
							}
						/>

						<PopoverContent aria-label={label} className="w-auto p-0" align="start">
							<Calendar
								className="bg-transparent"
								mode="single"
								selected={value}
								onSelect={handleDateSelect}
								defaultMonth={value}
								captionLayout="dropdown"
								startMonth={startMonth}
								endMonth={endMonth}
							/>
						</PopoverContent>
					</Popover>

					{value && !readOnly && (
						<Button
							type="button"
							variant="ghost"
							size="icon"
							className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 size-6 -translate-y-1/2"
							onClick={() => onChange?.(undefined)}
							aria-label={t('clearInput')}
						>
							<X size={4} />
						</Button>
					)}
				</div>

				{/* 時刻 */}
				<Input
					type="time"
					id={timeInputId}
					aria-label={`${label} - time`}
					aria-invalid={!!error}
					step={withSeconds ? 1 : 60}
					value={value ? format(value, timeFormat) : ''}
					onChange={handleTimeChange}
					readOnly={readOnly}
					className={cn(
						'bg-background w-32 appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none',
						sizeClass,
						readOnly && 'border-dashed',
					)}
				/>
			</div>

			{error && <FieldError>{error}</FieldError>}
		</Field>
	);
}
