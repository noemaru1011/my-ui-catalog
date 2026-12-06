import { format } from 'date-fns';
import { X } from 'lucide-react';
import { useId } from 'react';
import type { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Badge } from '../../ui/badge';

type DateTimeRangeProps = {
	/** idは指定しなかった場合、自動採番。日付ボタンのidになり、時刻入力には `${id}-start-time` / `${id}-end-time` が付く。 */
	id?: string;
	label: string;
	value?: DateRange;
	onChange?: (range: DateRange | undefined) => void;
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
	numberOfMonths?: number;
};

/** date の日付に、time の時刻（未指定なら 00:00:00）を合成する。 */
function withTime(date: Date | undefined, time: Date | undefined) {
	if (!date) return undefined;
	const next = new Date(date);
	next.setHours(time?.getHours() ?? 0, time?.getMinutes() ?? 0, time?.getSeconds() ?? 0, 0);
	return next;
}

/** `HH:mm` / `HH:mm:ss` 形式の文字列を日付に反映する。 */
function applyTimeString(date: Date, timeString: string) {
	const [hours = 0, minutes = 0, seconds = 0] = timeString.split(':').map(Number);
	const next = new Date(date);
	next.setHours(hours, minutes, seconds, 0);
	return next;
}

export function DateTimeRange({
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
	numberOfMonths = 2,
}: DateTimeRangeProps) {
	const generatedId = useId();
	const inputId = id ?? generatedId;
	const startTimeInputId = `${inputId}-start-time`;
	const endTimeInputId = `${inputId}-end-time`;
	const { t } = useTranslation();

	const sizeClass = {
		sm: 'h-7',
		md: 'h-8',
		lg: 'h-10',
	}[inputSize];

	const timeFormat = withSeconds ? 'HH:mm:ss' : 'HH:mm';

	const displayValue = value?.from
		? value.to
			? `${format(value.from, 'yyyy/MM/dd')} - ${format(value.to, 'yyyy/MM/dd')}`
			: `${format(value.from, 'yyyy/MM/dd')} -`
		: undefined;

	/** カレンダーで範囲を選んだとき。既存の開始・終了時刻をそれぞれ引き継ぐ。 */
	const handleRangeSelect = (selected: DateRange | undefined) => {
		if (!selected) {
			onChange?.(undefined);
			return;
		}
		const isInitialSingleDayRange =
			!value?.from &&
			selected.from &&
			selected.to &&
			selected.from.getTime() === selected.to.getTime();
		onChange?.({
			from: withTime(selected.from, value?.from),
			to: isInitialSingleDayRange ? undefined : withTime(selected.to, value?.to),
		});
	};

	/** 時刻入力が変わったとき。対応する日付が未選択なら何もしない。 */
	const handleTimeChange = (key: 'from' | 'to') => (e: React.ChangeEvent<HTMLInputElement>) => {
		const target = value?.[key];
		if (readOnly || !value || !target || !e.target.value) return;
		onChange?.({ ...value, [key]: applyTimeString(target, e.target.value) });
	};

	const timeInputClassName = cn(
		'bg-background w-32 appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none',
		sizeClass,
		readOnly && 'border-dashed',
	);

	return (
		<Field data-invalid={!!error}>
			<FieldLabel htmlFor={inputId}>
				{label}
				{required && <span className="text-destructive">*</span>}
				{readOnly && <Badge variant="outline">{t('notEditable')}</Badge>}
			</FieldLabel>

			{description && <FieldDescription>{description}</FieldDescription>}

			<div className="flex flex-wrap items-center gap-2">
				{/* 日付範囲 */}
				<div className="relative min-w-56 flex-1">
					<Popover>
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
										!displayValue && 'text-muted-foreground',
										displayValue && !readOnly && 'pr-9',
										readOnly && 'border-dashed',
									)}
								>
									{displayValue ?? t('dateRangePlaceholder')}
								</Button>
							}
						/>

						<PopoverContent aria-label={label} className="w-auto p-0" align="start">
							<Calendar
								className="bg-transparent"
								mode="range"
								selected={value}
								onSelect={handleRangeSelect}
								defaultMonth={value?.from}
								numberOfMonths={numberOfMonths}
								captionLayout="dropdown"
								startMonth={startMonth}
								endMonth={endMonth}
							/>
						</PopoverContent>
					</Popover>

					{displayValue && !readOnly && (
						<Button
							type="button"
							variant="ghost"
							size="icon"
							tabIndex={-1}
							className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1 size-6 -translate-y-1/2"
							onClick={() => onChange?.(undefined)}
							aria-label={t('clearInput')}
						>
							<X size={4} />
						</Button>
					)}
				</div>

				{/* 開始時刻 */}
				<Input
					type="time"
					id={startTimeInputId}
					aria-label={`${label} - start time`}
					aria-invalid={!!error}
					step={withSeconds ? 1 : 60}
					value={value?.from ? format(value.from, timeFormat) : ''}
					onChange={handleTimeChange('from')}
					readOnly={readOnly}
					className={timeInputClassName}
				/>

				<span aria-hidden="true" className="text-muted-foreground">
					-
				</span>

				{/* 終了時刻 */}
				<Input
					type="time"
					id={endTimeInputId}
					aria-label={`${label} - end time`}
					aria-invalid={!!error}
					step={withSeconds ? 1 : 60}
					value={value?.to ? format(value.to, timeFormat) : ''}
					onChange={handleTimeChange('to')}
					readOnly={readOnly}
					className={timeInputClassName}
				/>
			</div>

			{error && <FieldError>{error}</FieldError>}
		</Field>
	);
}
