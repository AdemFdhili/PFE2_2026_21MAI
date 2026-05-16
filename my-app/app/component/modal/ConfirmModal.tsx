import { Button, Modal } from "antd"
import Image from "next/image"
import greencheck from '@/app/assets/greencheckIcon.jpg'

interface Props {
  open: boolean
  record: any
  loading: boolean
  onCancel: () => void
  onConfirm: () => void
}

export const ConfirmAcceptModal = ({open,record,loading,onCancel,onConfirm,}: Props) => (
  <Modal
    open={open}
    onCancel={onCancel}
    footer={null}
    centered
    width={607}
    className="rounded-[18px]"
    styles={{
      body: {
        padding: '23px 10px',
      },
    }}
  >

    <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center mb-4">
      <Image
        src={greencheck}
        alt="approve"
        className="w-[50px] h-[54px] object-contain"
      />
    </div>


    <h2 className="!font-semibold !text-[16px] !leading-[24px] !tracking-[0.15px] !text-[#2A2E34] m-0">
      Are you sure you want to Accept{' '}
      <span className="font-semibold">
        {record?.user_name}
      </span>
      's application?
    </h2>


    <p className="!font-medium !text-[14px] !leading-[20px] !tracking-[0.1px] !text-[#374957] mt-2 mb-8">
      This will move the candidate to the hiring process.
    </p>


    <div className="flex justify-end gap-3">
      <Button
        className="!w-[259.5px] !h-[40px] !rounded-[8px]"
        onClick={onCancel}
      >
        Cancel
      </Button>

      <Button
        className="!w-[259.5px] !h-[40px] !rounded-[8px] !bg-[#7f56d9] !text-white !border-0 hover:!bg-[#6941c6]"
        loading={loading}
        onClick={onConfirm}
      >
        Approve
      </Button>
    </div>
  </Modal>
)