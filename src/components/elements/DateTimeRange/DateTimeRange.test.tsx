import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { DateTimeRange } from './DateTimeRange';

/** 開始時刻入力の aria-label は `${label} - start time` */
function startTimeLabel(label: string) {
	return `${label} - start time`;
}

/** 終了時刻入力の aria-label は `${label} - end time` */
function endTimeLabel(label: string) {
	return `${label} - end time`;
}

const FROM = new Date(2024, 5, 15, 10, 30);
const TO = new Date(2024, 5, 20, 18, 45);

describe('DateTimeRange', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('表示', () => {
		it('id を省略した場合は自動生成した id をラベルに関連付ける', () => {
			render(<DateTimeRange label="期間" />);

			const button = screen.getByText(i18n.t('dateRangePlaceholder'), {
				selector: 'button',
			});

			expect(button).toHaveAttribute('id');
			expect(screen.getByText('期間').closest('label')).toHaveAttribute('for', button.id);
		});

		it('id を指定した場合は時刻入力に start / end 用の id を設定する', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveAttribute(
				'id',
				'range-start-time',
			);
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveAttribute('id', 'range-end-time');
		});

		it('ラベルとデフォルトのプレースホルダーを表示する', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.getByText('期間')).toBeInTheDocument();
			expect(
				screen.getByText(i18n.t('dateRangePlaceholder'), {
					selector: 'button',
				}),
			).toBeInTheDocument();
		});

		it('from と to がある場合に yyyy/MM/dd - yyyy/MM/dd 形式で表示する', () => {
			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} />);

			expect(
				screen.getByText('2024/06/15 - 2024/06/20', { selector: 'button' }),
			).toBeInTheDocument();
		});

		it('from のみの場合に yyyy/MM/dd - 形式で表示する', () => {
			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: undefined }} />);

			expect(screen.getByText('2024/06/15 -', { selector: 'button' })).toBeInTheDocument();
		});

		it('value が未指定の場合に時刻入力を空にする', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveValue('');
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveValue('');
		});

		it('required が true の場合に必須マークを表示する', () => {
			render(<DateTimeRange id="range" label="期間" required />);

			expect(screen.getByText('*')).toBeInTheDocument();
		});

		it('required が false の場合に必須マークを表示しない', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.queryByText('*')).not.toBeInTheDocument();
		});

		it('description が指定された場合に説明文を表示する', () => {
			render(<DateTimeRange id="range" label="期間" description="期間を選択してください" />);

			expect(screen.getByText('期間を選択してください')).toBeInTheDocument();
		});

		it('description が未指定の場合に説明文を表示しない', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.queryByText('期間を選択してください')).not.toBeInTheDocument();
		});
	});

	describe('時刻の表示', () => {
		it('withSeconds が未指定の場合に HH:mm 形式で表示する', () => {
			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{
						from: new Date(2024, 5, 15, 10, 30, 45),
						to: new Date(2024, 5, 20, 18, 45, 50),
					}}
				/>,
			);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveValue('10:30');
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveValue('18:45');
		});

		it('withSeconds が true の場合に HH:mm:ss 形式で表示する', () => {
			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{
						from: new Date(2024, 5, 15, 10, 30, 45),
						to: new Date(2024, 5, 20, 18, 45, 50),
					}}
					withSeconds
				/>,
			);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveValue('10:30:45');
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveValue('18:45:50');
		});

		it('to が未指定の場合に終了時刻のみ空にする', () => {
			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: undefined }} />);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveValue('10:30');
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveValue('');
		});

		it.each([
			[false, '60'],
			[true, '1'],
		] as const)('withSeconds が %s の場合に step を %s にする', (withSeconds, expectedStep) => {
			render(<DateTimeRange id="range" label="期間" withSeconds={withSeconds} />);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveAttribute('step', expectedStep);
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveAttribute('step', expectedStep);
		});
	});

	describe('エラー状態', () => {
		it('error が指定された場合にエラーメッセージを表示する', () => {
			render(<DateTimeRange id="range" label="期間" error="期間は必須です" />);

			expect(screen.getByText('期間は必須です')).toBeInTheDocument();
		});

		it('error が指定された場合に日付ボタンと時刻入力の aria-invalid を true にする', () => {
			render(<DateTimeRange id="range" label="期間" error="期間は必須です" />);

			expect(screen.getByRole('button', { name: '期間' })).toHaveAttribute('aria-invalid', 'true');
			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveAttribute('aria-invalid', 'true');
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveAttribute('aria-invalid', 'true');
		});

		it('error が未指定の場合に日付ボタンと時刻入力の aria-invalid を false にする', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.getByRole('button', { name: '期間' })).toHaveAttribute('aria-invalid', 'false');
			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveAttribute(
				'aria-invalid',
				'false',
			);
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveAttribute('aria-invalid', 'false');
		});
	});

	describe('readOnly', () => {
		it('readOnly が true の場合に編集不可バッジを表示する', () => {
			render(<DateTimeRange id="range" label="期間" readOnly />);

			expect(screen.getByText('編集不可')).toBeInTheDocument();
		});

		it('readOnly が false の場合に編集不可バッジを表示しない', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.queryByText('編集不可')).not.toBeInTheDocument();
		});

		it('readOnly が true の場合に日付ボタンを無効化する', () => {
			render(<DateTimeRange id="range" label="期間" readOnly />);

			expect(screen.getByRole('button', { name: '期間編集不可' })).toBeDisabled();
		});

		it('readOnly が true の場合に時刻入力を readonly にする', () => {
			render(<DateTimeRange id="range" label="期間" readOnly />);

			expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveAttribute('readonly');
			expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveAttribute('readonly');
		});

		it('readOnly が false の場合に時刻入力を readonly にしない', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.getByLabelText(startTimeLabel('期間'))).not.toHaveAttribute('readonly');
			expect(screen.getByLabelText(endTimeLabel('期間'))).not.toHaveAttribute('readonly');
		});

		it('readOnly が true の場合にカレンダーを開けない', async () => {
			const user = userEvent.setup();

			render(<DateTimeRange id="range" label="期間" readOnly />);

			await user.click(screen.getByRole('button', { name: '期間編集不可' }));

			expect(screen.queryByRole('grid')).not.toBeInTheDocument();
		});

		it('readOnly が true の場合に時刻を変更しても onChange を呼び出さない', () => {
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
					readOnly
				/>,
			);

			fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
				target: { value: '14:45' },
			});
			fireEvent.change(screen.getByLabelText(endTimeLabel('期間')), {
				target: { value: '20:00' },
			});

			expect(onChange).not.toHaveBeenCalled();
		});
	});

	describe('サイズ', () => {
		it.each([
			['sm', 'h-7'],
			['md', 'h-8'],
			['lg', 'h-10'],
		] as const)(
			'inputSize が %s の場合に日付ボタンと時刻入力へ対応するクラスを設定する',
			(inputSize, expectedClass) => {
				render(<DateTimeRange id="range" label="期間" inputSize={inputSize} />);

				expect(screen.getByRole('button', { name: '期間' })).toHaveClass(expectedClass);
				expect(screen.getByLabelText(startTimeLabel('期間'))).toHaveClass(expectedClass);
				expect(screen.getByLabelText(endTimeLabel('期間'))).toHaveClass(expectedClass);
			},
		);
	});

	describe('クリア', () => {
		it('値がある場合にクリアボタンを表示する', () => {
			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} />);

			expect(screen.getByRole('button', { name: '入力をクリア' })).toBeInTheDocument();
		});

		it('値が未指定の場合にクリアボタンを表示しない', () => {
			render(<DateTimeRange id="range" label="期間" />);

			expect(screen.queryByRole('button', { name: '入力をクリア' })).not.toBeInTheDocument();
		});

		it('クリアボタンをクリックすると onChange を undefined で呼び出す', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
				/>,
			);

			await user.click(screen.getByRole('button', { name: '入力をクリア' }));

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange).toHaveBeenCalledWith(undefined);
		});

		it('onChange が未指定でもクリア時にエラーにならない', async () => {
			const user = userEvent.setup();

			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} />);

			await expect(
				user.click(screen.getByRole('button', { name: '入力をクリア' })),
			).resolves.toBeUndefined();
		});

		it('readOnly が true の場合にクリアボタンを表示しない', () => {
			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} readOnly />);

			expect(screen.queryByRole('button', { name: '入力をクリア' })).not.toBeInTheDocument();
		});
	});

	describe('範囲選択', () => {
		it('ボタンをクリックするとカレンダーを表示する', async () => {
			const user = userEvent.setup();

			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} />);

			await user.click(screen.getByRole('button', { name: '期間' }));

			const dialog = await screen.findByRole('dialog', { name: '期間' });

			expect(within(dialog).getAllByRole('grid').length).toBeGreaterThan(0);
		});

		it('numberOfMonths の数だけカレンダーを表示する', async () => {
			const user = userEvent.setup();

			render(
				<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} numberOfMonths={3} />,
			);

			await user.click(screen.getByRole('button', { name: '期間' }));

			const dialog = await screen.findByRole('dialog', { name: '期間' });

			expect(within(dialog).getAllByRole('grid')).toHaveLength(3);
		});

		it('終了日を選択すると開始・終了それぞれの既存時刻を引き継いで onChange を呼び出す', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
				/>,
			);

			await user.click(screen.getByRole('button', { name: '期間' }));

			const dialog = await screen.findByRole('dialog', { name: '期間' });

			// 既存の範囲より後ろの日付を選ぶと、終了日だけが延びる
			await user.click(within(dialog).getByRole('button', { name: /June 25/i }));

			await waitFor(() => {
				expect(onChange).toHaveBeenCalledTimes(1);
			});

			expect(onChange.mock.calls[0][0]).toEqual({
				from: new Date(2024, 5, 15, 10, 30),
				to: new Date(2024, 5, 25, 18, 45),
			});
		});

		it('値が未指定の状態で日付を選択すると from のみ 00:00:00 で onChange を呼び出す', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();

			render(<DateTimeRange id="range" label="期間" onChange={onChange} />);

			await user.click(screen.getByRole('button', { name: '期間' }));

			const dialog = await screen.findByRole('dialog', { name: '期間' });

			// 未選択時は現在月が表示されるため、月に依存せず 1 日を選ぶ
			await user.click(within(dialog).getAllByRole('button', { name: /^1(?!\d)/ })[0]);

			await waitFor(() => {
				expect(onChange).toHaveBeenCalledTimes(1);
			});

			const range = onChange.mock.calls[0][0] as { from?: Date; to?: Date };

			expect(range.from?.getDate()).toBe(1);
			expect(range.from?.getHours()).toBe(0);
			expect(range.from?.getMinutes()).toBe(0);
			expect(range.from?.getSeconds()).toBe(0);
			expect(range.to).toBeUndefined();
		});

		it('onChange が未指定でも範囲選択時にエラーにならない', async () => {
			const user = userEvent.setup();

			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} />);

			await user.click(screen.getByRole('button', { name: '期間' }));

			const dialog = await screen.findByRole('dialog', { name: '期間' });

			await expect(
				user.click(within(dialog).getByRole('button', { name: /June 25/i })),
			).resolves.toBeUndefined();
		});
	});

	describe('時刻入力', () => {
		it('開始時刻を変更すると終了を保ったまま onChange を呼び出す', () => {
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
				/>,
			);

			fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
				target: { value: '14:45' },
			});

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange.mock.calls[0][0]).toEqual({
				from: new Date(2024, 5, 15, 14, 45, 0),
				to: TO,
			});
		});

		it('終了時刻を変更すると開始を保ったまま onChange を呼び出す', () => {
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
				/>,
			);

			fireEvent.change(screen.getByLabelText(endTimeLabel('期間')), {
				target: { value: '21:15' },
			});

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange.mock.calls[0][0]).toEqual({
				from: FROM,
				to: new Date(2024, 5, 20, 21, 15, 0),
			});
		});

		it('withSeconds が true の場合に秒まで反映して onChange を呼び出す', () => {
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
					withSeconds
				/>,
			);

			fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
				target: { value: '14:45:30' },
			});

			expect(onChange.mock.calls[0][0]).toEqual({
				from: new Date(2024, 5, 15, 14, 45, 30),
				to: TO,
			});
		});

		it('時刻を変更しても元の value を破壊的に変更しない', () => {
			const from = new Date(2024, 5, 15, 10, 30);
			const to = new Date(2024, 5, 20, 18, 45);

			render(<DateTimeRange id="range" label="期間" value={{ from, to }} onChange={vi.fn()} />);

			fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
				target: { value: '14:45' },
			});
			fireEvent.change(screen.getByLabelText(endTimeLabel('期間')), {
				target: { value: '21:15' },
			});

			expect(from).toEqual(new Date(2024, 5, 15, 10, 30));
			expect(to).toEqual(new Date(2024, 5, 20, 18, 45));
		});

		it('日付が未選択の場合に時刻を変更しても onChange を呼び出さない', () => {
			const onChange = vi.fn();

			render(<DateTimeRange id="range" label="期間" onChange={onChange} />);

			fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
				target: { value: '14:45' },
			});
			fireEvent.change(screen.getByLabelText(endTimeLabel('期間')), {
				target: { value: '21:15' },
			});

			expect(onChange).not.toHaveBeenCalled();
		});

		it('to が未選択の場合に終了時刻を変更しても onChange を呼び出さない', () => {
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: undefined }}
					onChange={onChange}
				/>,
			);

			fireEvent.change(screen.getByLabelText(endTimeLabel('期間')), {
				target: { value: '21:15' },
			});

			expect(onChange).not.toHaveBeenCalled();
		});

		it('時刻を空にした場合に onChange を呼び出さない', () => {
			const onChange = vi.fn();

			render(
				<DateTimeRange
					id="range"
					label="期間"
					value={{ from: FROM, to: TO }}
					onChange={onChange}
				/>,
			);

			fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
				target: { value: '' },
			});

			expect(onChange).not.toHaveBeenCalled();
		});

		it('onChange が未指定でも時刻変更時にエラーにならない', () => {
			render(<DateTimeRange id="range" label="期間" value={{ from: FROM, to: TO }} />);

			expect(() =>
				fireEvent.change(screen.getByLabelText(startTimeLabel('期間')), {
					target: { value: '14:45' },
				}),
			).not.toThrow();
		});
	});
});
