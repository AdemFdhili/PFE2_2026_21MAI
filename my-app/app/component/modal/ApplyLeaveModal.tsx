import { Modal, Button, Select, DatePicker, Form, Input } from 'antd'
import type { Dayjs } from 'dayjs'
import dayjs from 'dayjs'

const LEAVE_TYPES = ['vacation', 'casual', 'personal', 'sick']

interface Props {
  open: boolean
  loading: boolean
  form: any
  onSubmit: () => void
  onCancel: () => void
}

const disablePast = (current: Dayjs) => current && current < dayjs().startOf('day')

const ApplyLeaveModal = ({ open, loading, form, onSubmit, onCancel }: Props) => (
  <Modal
    open={open}
    onCancel={onCancel}
    footer={null}
    centered
    width={600}
    styles={{ body: { padding: '10px' } }}
  >
    <h2 className="!font-semibold !text-[18px] !leading-[28px] !text-[#101828]">Apply For Leave</h2>
    <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mt-1 mb-3">Lorem Ipsum</p>

    <Form form={form} layout="vertical" requiredMark={false}>

      <Form.Item
        label={<span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">Leave Date</span>}
        name="leave_date"
        rules={[{ required: true, message: 'Please select a date' }]}
        className="mb-2"
      >
        <DatePicker
          className="w-full !h-[44px] !rounded-lg"
          placeholder="Select..."
          disabledDate={disablePast}
          format="MM/DD/YYYY"
        />
      </Form.Item>
      <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mb-3 -mt-5">
        This is a hint text to help user.
      </p>

      <Form.Item
        label={<span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">Number of Days</span>}
        name="days"
        rules={[{ required: true, message: 'Please enter number of days' }]}
        className="mb-2"
      >
        <Input type="number" min={1} placeholder="0" className="!h-[44px] !rounded-lg" />
      </Form.Item>
      <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mb-3 -mt-5">
        This is a hint text to help user.
      </p>

      <Form.Item
        label={<span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">Type</span>}
        name="type"
        rules={[{ required: true, message: 'Please select a leave type' }]}
        className="mb-2"
      >
        <Select placeholder="Select..." className="!h-[44px]">
          {LEAVE_TYPES.map((t) => (
            <Select.Option key={t} value={t}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mb-3 -mt-5">
        This is a hint text to help user.
      </p>

      <Form.Item
        label={<span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">Description</span>}
        name="description"
        rules={[{ required: true, message: 'Please enter a description' }]}
        className="mb-2"
      >
        <Input.TextArea
          placeholder="Type..."
          rows={5}
          className="!rounded-lg !resize-none"
        />
      </Form.Item>

    </Form>

    <div className="flex justify-end gap-3 mt-2">
      <Button
        onClick={onCancel}
        className="!h-[44px] !w-[137px] !rounded-[8px] !text-[#98A2B3] hover:!text-[#7f56d9]"
      >
        Cancel
      </Button>
      <Button
        loading={loading}
        onClick={onSubmit}
        className="!h-[44px] !w-[160px] !rounded-[8px] !bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6941c6]"
      >
        Apply For Leave
      </Button>
    </div>
  </Modal>
)

export default ApplyLeaveModal