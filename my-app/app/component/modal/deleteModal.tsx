import { Modal, Button } from 'antd'
import redJunk from '@/app/assets/redJunkIcon.jpg'
import Image from 'next/image'

interface Props {
  open: boolean
  record: any
  loading: boolean
  onCancel: () => void
  onClick: () => void
}

const DeleteApplicationModal = ({open,record,loading,onCancel,onClick,}: Props) => (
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
    <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center mb-4">
      <Image src={redJunk} alt="delete" className="w-[50px] h-[54px] object-contain" />
    </div>

    <h2 className="!font-semibold !text-[16px] !leading-[24px] !tracking-[0.15px] !text-[#2A2E34] m-0">
      Are you sure you want to Delete{' '}
      <span className="font-semibold">
        {record?.user_name}
      </span>
      ?
    </h2>

    <p className="!font-medium !text-[14px] !leading-[20px] !tracking-[0.1px] !text-[#374957] mt-2 mb-8">
      This action cannot be undone. The application will be permanently removed.
    </p>

    <div className="flex justify-end gap-3">
      <Button
        className="!w-[259.5px] !h-[40px] !rounded-[8px]"
        onClick={onCancel}
      >
        Cancel
      </Button>

      <Button
        className="!w-[259.5px] !h-[40px] !rounded-[8px] !bg-[#f04438] !text-white !border-0 hover:!bg-[#d92d20]"
        loading={loading}
        onClick={onClick}
      >
        Delete
      </Button>
    </div>
  </Modal>
)

export default DeleteApplicationModal