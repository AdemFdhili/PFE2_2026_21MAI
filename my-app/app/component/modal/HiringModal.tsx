import { Modal, Button, Input, Select, DatePicker, Form } from 'antd'
import Title from 'antd/es/typography/Title'

const DEPARTMENTS = ['Engineering', 'Commerce', 'Product Design']

interface Props {
  open: boolean
  record: any
  loading: boolean
  form: any
  onClick: () => void
  onCancel: () => void
}

const HiringApprovalModal = ({open,record,loading,form,onClick,onCancel,}: Props) => (
  <Modal
    open={open}
    onCancel={onCancel}
    footer={null}
    centered
    width={897}
    className="rounded-xl"
    styles={{
      body: {
        padding: '10px',
      },
    }}
  >

    <Title className="!font-medium !text-[18px] !leading-[28px] !text-[#101828]">
      Hiring Approval
    </Title>

    <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mt-1 mb-3">
      Filling details for{' '}
      <span className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] text-[667085]">
        {record?.user_name}
      </span>
      's application.
    </p>

    <Form form={form} layout="vertical" requiredMark={false}>

      <Form.Item
        label={
          <span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">
            Hiring date
          </span>
        }
        name="hiring_date"
        rules={[{ required: true, message: 'Please select a hiring date' }]}
        className="mb-2"
      >
        <DatePicker
          className="w-full h-[44px] rounded-lg"
          placeholder="Select..."
        />
      </Form.Item>
      <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mb-3 -mt-5">
        please fill the hiring date
      </p>


      <Form.Item
        label={
          <span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">
            Departement
          </span>
        }
        name="department"
        rules={[{ required: true, message: 'Please select a department' }]}
        className="mb-2"
      >
        <Select
          placeholder="Select..."
          className="h-[44px]"
        >
          {DEPARTMENTS.map((d) => (
            <Select.Option key={d} value={d}>
              {d}
            </Select.Option>
          ))}
        </Select>
      </Form.Item>
      <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mb-3 -mt-5">
        please fill department name
      </p>


      <Form.Item
        label={
          <span className="!font-medium !text-[14px] !leading-[20px] text-[#344054]">
            Rate per month
          </span>
        }
        name="rate_per_month"
        rules={[{ required: true, message: 'Please enter a rate' }]}
        className="mb-2"
      >
        <Input
          type="number"
          placeholder="0"
          className="h-[44px] rounded-lg"
          min={0}
        />
      </Form.Item>
      <p className="!font-normal !text-[14px] !leading-[20px] !text-[#667085] mb-3 -mt-5">
        please choose the rate
      </p>
    </Form>


    <div className="flex justify-end gap-3">
      <Button className="!h-[40px] !w-[137px] !rounded-[8px] !text-[#98A2B3]  hover:!text-[#7f56d9]  rounded-lg" onClick={onCancel}>
        Cancel
      </Button>

      <Button
        className="!h-[40px] !w-[100px] !rounded-[8px] !bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6941c6]"
        loading={loading}
        onClick={onClick}
      >
        Done
      </Button>
    </div>
  </Modal>
)

export default HiringApprovalModal