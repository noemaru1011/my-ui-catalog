import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import i18n from '@/i18n';
import { DateTimePicker } from './DateTimePicker';

function timeLabel(label: string) {
	return `${label} - time`;
}

describe('DateTimePicker', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	describe('表示', () => {
		it('id を省略した場合は自動生成した id をラベルに関連付ける', () => {
			render(<DateTimePicker label="開始日時" />);

			const button = screen.getByText(i18n.t('datePickerPlaceholder'), {
				selector: 'button',
			});

			expect(button).toHaveAttribute('id');
			expect(screen.getByText('開始日時').closest('label')).toHaveAttribute('for', button.id);
		});

		it('id を指定した場合は時刻入力に「id-time」形式の id を設定する', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveAttribute('id', 'datetime-time');
		});

		it('ラベルとデフォルトのプレースホルダーを表示する', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.getByText('開始日時')).toBeInTheDocument();
			expect(
				screen.getByText(i18n.t('datePickerPlaceholder'), {
					selector: 'button',
				}),
			).toBeInTheDocument();
		});

		it('value に指定した日付を yyyy/MM/dd 形式で表示する', () => {
			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			expect(screen.getByText('2024/06/15', { selector: 'button' })).toBeInTheDocument();
		});

		it('value が未指定の場合に時刻入力を空にする', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveValue('');
		});

		it('required が true の場合に必須マークを表示する', () => {
			render(<DateTimePicker id="datetime" label="開始日時" required />);

			expect(screen.getByText('*')).toBeInTheDocument();
		});

		it('required が false の場合に必須マークを表示しない', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.queryByText('*')).not.toBeInTheDocument();
		});

		it('description が指定された場合に説明文を表示する', () => {
			render(
				<DateTimePicker id="datetime" label="開始日時" description="開始日時を選択してください" />,
			);

			expect(screen.getByText('開始日時を選択してください')).toBeInTheDocument();
		});

		it('description が未指定の場合に説明文を表示しない', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.queryByText('開始日時を選択してください')).not.toBeInTheDocument();
		});
	});

	describe('時刻の表示', () => {
		it('withSeconds が未指定の場合に HH:mm 形式で表示する', () => {
			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30, 45)} />,
			);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveValue('10:30');
		});

		it('withSeconds が true の場合に HH:mm:ss 形式で表示する', () => {
			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30, 45)}
					withSeconds
				/>,
			);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveValue('10:30:45');
		});

		it('withSeconds が未指定の場合に step を 60 にする', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveAttribute('step', '60');
		});

		it('withSeconds が true の場合に step を 1 にする', () => {
			render(<DateTimePicker id="datetime" label="開始日時" withSeconds />);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveAttribute('step', '1');
		});
	});

	describe('エラー状態', () => {
		it('error が指定された場合にエラーメッセージを表示する', () => {
			render(<DateTimePicker id="datetime" label="開始日時" error="開始日時は必須です" />);

			expect(screen.getByText('開始日時は必須です')).toBeInTheDocument();
		});

		it('error が指定された場合に日付ボタンと時刻入力の aria-invalid を true にする', () => {
			render(<DateTimePicker id="datetime" label="開始日時" error="開始日時は必須です" />);

			expect(screen.getByRole('button', { name: '開始日時' })).toHaveAttribute(
				'aria-invalid',
				'true',
			);
			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveAttribute('aria-invalid', 'true');
		});

		it('error が未指定の場合に日付ボタンと時刻入力の aria-invalid を false にする', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.getByRole('button', { name: '開始日時' })).toHaveAttribute(
				'aria-invalid',
				'false',
			);
			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveAttribute('aria-invalid', 'false');
		});
	});

	describe('readOnly', () => {
		it('readOnly が true の場合に編集不可バッジを表示する', () => {
			render(<DateTimePicker id="datetime" label="開始日時" readOnly />);

			expect(screen.getByText('編集不可')).toBeInTheDocument();
		});

		it('readOnly が false の場合に編集不可バッジを表示しない', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.queryByText('編集不可')).not.toBeInTheDocument();
		});

		it('readOnly が true の場合に日付ボタンを無効化する', () => {
			render(<DateTimePicker id="datetime" label="開始日時" readOnly />);

			expect(screen.getByRole('button', { name: '開始日時編集不可' })).toBeDisabled();
		});

		it('readOnly が true の場合に時刻入力を readonly にする', () => {
			render(<DateTimePicker id="datetime" label="開始日時" readOnly />);

			expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveAttribute('readonly');
		});

		it('readOnly が false の場合に時刻入力を readonly にしない', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.getByLabelText(timeLabel('開始日時'))).not.toHaveAttribute('readonly');
		});

		it('readOnly が true の場合にカレンダーを開けない', async () => {
			const user = userEvent.setup();

			render(<DateTimePicker id="datetime" label="開始日時" readOnly />);

			await user.click(screen.getByRole('button', { name: '開始日時編集不可' }));

			expect(screen.queryByRole('grid')).not.toBeInTheDocument();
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
				render(<DateTimePicker id="datetime" label="開始日時" inputSize={inputSize} />);

				expect(screen.getByRole('button', { name: '開始日時' })).toHaveClass(expectedClass);
				expect(screen.getByLabelText(timeLabel('開始日時'))).toHaveClass(expectedClass);
			},
		);
	});

	describe('クリア', () => {
		it('値がある場合にクリアボタンを表示する', () => {
			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			expect(screen.getByRole('button', { name: '入力をクリア' })).toBeInTheDocument();
		});

		it('値が未指定の場合にクリアボタンを表示しない', () => {
			render(<DateTimePicker id="datetime" label="開始日時" />);

			expect(screen.queryByRole('button', { name: '入力をクリア' })).not.toBeInTheDocument();
		});

		it('クリアボタンをクリックすると onChange を undefined で呼び出す', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();

			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30)}
					onChange={onChange}
				/>,
			);

			await user.click(screen.getByRole('button', { name: '入力をクリア' }));

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange).toHaveBeenCalledWith(undefined);
		});

		it('onChange が未指定でもクリア時にエラーにならない', async () => {
			const user = userEvent.setup();

			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			await expect(
				user.click(screen.getByRole('button', { name: '入力をクリア' })),
			).resolves.toBeUndefined();
		});

		it('readOnly が true の場合にクリアボタンを表示しない', () => {
			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30)}
					readOnly
				/>,
			);

			expect(screen.queryByRole('button', { name: '入力をクリア' })).not.toBeInTheDocument();
		});
	});

	describe('日付選択', () => {
		it('ボタンをクリックするとカレンダーを表示する', async () => {
			const user = userEvent.setup();

			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			await user.click(screen.getByRole('button', { name: '開始日時' }));

			const dialog = await screen.findByRole('dialog', { name: '開始日時' });
			const calendar = within(dialog).getByRole('grid');

			expect(calendar).toBeInTheDocument();
			expect(within(calendar).getByRole('button', { name: /^15 / })).toBeInTheDocument();
		});

		it('日付を選択すると既存の時刻を引き継いだ Date で onChange を呼び出す', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();

			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30, 45)}
					onChange={onChange}
				/>,
			);

			await user.click(screen.getByRole('button', { name: '開始日時' }));

			const calendar = await screen.findByRole('grid');

			await user.click(within(calendar).getByRole('button', { name: /June 20/i }));

			await waitFor(() => {
				expect(onChange).toHaveBeenCalledTimes(1);
				expect(onChange.mock.calls[0][0]).toEqual(new Date(2024, 5, 20, 10, 30, 45));
			});
		});

		it('値が未指定の状態で日付を選択すると 00:00:00 で onChange を呼び出す', async () => {
			const user = userEvent.setup();
			const onChange = vi.fn();

			render(<DateTimePicker id="datetime" label="開始日時" onChange={onChange} />);

			await user.click(screen.getByRole('button', { name: '開始日時' }));

			const calendar = await screen.findByRole('grid');

			// 未選択時は現在月が表示されるため、月に依存せず 1 日を選ぶ
			const day1 = within(calendar)
				.getAllByRole('button', { name: /^1(?!\d)/ })
				.find((b) => !b.closest('[data-outside="true"]'));

			if (!day1) {
				throw new Error('ボタンが見つかりませんでした');
			}

			await user.click(day1);
			const selected = onChange.mock.calls[0][0] as Date;

			expect(selected.getDate()).toBe(1);
			expect(selected.getHours()).toBe(0);
			expect(selected.getMinutes()).toBe(0);
			expect(selected.getSeconds()).toBe(0);
		});

		it('日付を選択するとカレンダーを閉じる', async () => {
			const user = userEvent.setup();

			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			await user.click(screen.getByRole('button', { name: '開始日時' }));

			const calendar = await screen.findByRole('grid');

			await user.click(within(calendar).getByRole('button', { name: /June 20/i }));

			await waitFor(() => {
				expect(screen.queryByRole('grid')).not.toBeInTheDocument();
			});
		});

		it('onChange が未指定でも日付選択時にエラーにならない', async () => {
			const user = userEvent.setup();

			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			await user.click(screen.getByRole('button', { name: '開始日時' }));

			const calendar = await screen.findByRole('grid');

			await expect(
				user.click(within(calendar).getByRole('button', { name: /June 20/i })),
			).resolves.toBeUndefined();
		});
	});

	describe('時刻入力', () => {
		it('時刻を変更すると日付を保ったまま新しい時刻で onChange を呼び出す', () => {
			const onChange = vi.fn();

			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30)}
					onChange={onChange}
				/>,
			);

			fireEvent.change(screen.getByLabelText(timeLabel('開始日時')), {
				target: { value: '14:45' },
			});

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange.mock.calls[0][0]).toEqual(new Date(2024, 5, 15, 14, 45, 0));
		});

		it('withSeconds が true の場合に秒まで反映して onChange を呼び出す', () => {
			const onChange = vi.fn();

			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30)}
					onChange={onChange}
					withSeconds
				/>,
			);

			fireEvent.change(screen.getByLabelText(timeLabel('開始日時')), {
				target: { value: '14:45:30' },
			});

			expect(onChange).toHaveBeenCalledTimes(1);
			expect(onChange.mock.calls[0][0]).toEqual(new Date(2024, 5, 15, 14, 45, 30));
		});

		it('時刻を変更しても元の value を破壊的に変更しない', () => {
			const value = new Date(2024, 5, 15, 10, 30);

			render(<DateTimePicker id="datetime" label="開始日時" value={value} onChange={vi.fn()} />);

			fireEvent.change(screen.getByLabelText(timeLabel('開始日時')), {
				target: { value: '14:45' },
			});

			expect(value).toEqual(new Date(2024, 5, 15, 10, 30));
		});

		it('日付が未選択の場合に時刻を変更しても onChange を呼び出さない', () => {
			const onChange = vi.fn();

			render(<DateTimePicker id="datetime" label="開始日時" onChange={onChange} />);

			fireEvent.change(screen.getByLabelText(timeLabel('開始日時')), {
				target: { value: '14:45' },
			});

			expect(onChange).not.toHaveBeenCalled();
		});

		it('時刻を空にした場合に onChange を呼び出さない', () => {
			const onChange = vi.fn();

			render(
				<DateTimePicker
					id="datetime"
					label="開始日時"
					value={new Date(2024, 5, 15, 10, 30)}
					onChange={onChange}
				/>,
			);

			fireEvent.change(screen.getByLabelText(timeLabel('開始日時')), {
				target: { value: '' },
			});

			expect(onChange).not.toHaveBeenCalled();
		});

		it('onChange が未指定でも時刻変更時にエラーにならない', () => {
			render(
				<DateTimePicker id="datetime" label="開始日時" value={new Date(2024, 5, 15, 10, 30)} />,
			);

			expect(() =>
				fireEvent.change(screen.getByLabelText(timeLabel('開始日時')), {
					target: { value: '14:45' },
				}),
			).not.toThrow();
		});
	});
});
