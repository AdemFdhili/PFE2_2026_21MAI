import { Modal, Button, Avatar, Typography } from 'antd'
import {CalendarOutlined,ClockCircleOutlined,BankOutlined,MessageOutlined,FieldTimeOutlined,} from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title, Text } = Typography

interface LeaveRequestModalProps {
    record: any | null
    onClose: () => void
}

const leaveTypeConfig: Record<string, { label: string; color: string; bg: string; pillBg: string; border: string }> = {
    vacation: { label: 'Vacation', color: '#B54708', bg: '#FFF4ED', pillBg: '#ffe8c7', border: '#B54708' },
    casual:   { label: 'Casual',   color: '#4a1bb6', bg: '#EDE9FE', pillBg: '#d1c7fb', border: '#6941C6' },
    personal: { label: 'Personal', color: '#175CD3', bg: '#EFF4FF', pillBg: '#dce6fd', border: '#175CD3' },
    sick:     { label: 'Sick',     color: '#a90d02', bg: '#FEF3F2', pillBg: '#fad9d7', border: '#a90d02' },
}

const LeaveRequestModal = ({ record, onClose }: LeaveRequestModalProps) => {
    const a        = record?.applicant
    const fullName = a ? `${a.first_name ?? ''} ${a.last_name ?? ''}`.trim() : '—'
    const initials = fullName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()

    const tc = leaveTypeConfig[record?.type] ?? leaveTypeConfig.casual

    return (
        <Modal
            open={!!record}
            onCancel={onClose}
            footer={null}
            width={480}
            centered
            closable={false}
            className="!p-0"
            style={{ borderRadius: 16 }}
        >
            {record && (
                <div
                    className="flex flex-col gap-4 p-5"
                    style={{
                        background: tc.bg,
                        borderRadius: 16,
                    }}
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <Text
                                className="!text-[11px] !font-semibold uppercase tracking-widest block mb-1"
                                style={{ color: tc.color }}
                            >
                                {tc.label} Leave
                            </Text>
                            <Title level={4} className="!mb-0.5 !text-[#101828] !leading-snug">
                                {fullName}
                            </Title>
                            <Text className="text-[13px] text-[#667085] capitalize block">
                                {a?.role ?? '—'}
                            </Text>
                            {a?.candidate_email && (
                                <Text className="text-[12px] text-[#667085] block">{a.candidate_email}</Text>
                            )}
                        </div>

                        <Avatar
                            size={52}
                            src={a?.avatar_url}
                            style={{
                                background: `linear-gradient(135deg, ${tc.pillBg}, ${tc.color})`,
                                color: '#fff',
                                borderRadius: 12,
                                flexShrink: 0,
                                fontWeight: 700,
                                fontSize: 16,
                            }}
                        >
                            {!a?.avatar_url && initials}
                        </Avatar>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
                            style={{ background: tc.pillBg, color: tc.color, border: `1px solid ${tc.border}` }}
                        >
                            <CalendarOutlined />
                            {dayjs(record.from_date).format('MMM DD')} → {dayjs(record.to_date).format('MMM DD, YYYY')}
                        </span>

                        <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
                            style={{ background: tc.pillBg, color: tc.color, border: `1px solid ${tc.border}` }}
                        >
                            <ClockCircleOutlined />
                            {record.days} {record.days === 1 ? 'day' : 'days'}
                        </span>

                        {a?.department && (
                            <span
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
                                style={{ background: tc.pillBg, color: tc.color, border: `1px solid ${tc.border}` }}
                            >
                                <BankOutlined />
                                {a.department}
                            </span>
                        )}

                        <span
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-medium"
                            style={{ background: tc.pillBg, color: tc.color, border: `1px solid ${tc.border}` }}
                        >
                            <FieldTimeOutlined />
                            Requested {dayjs(record.created_at).format('MMM DD, YYYY · HH:mm')}
                        </span>
                    </div>

                    {record.description && (
                        <div
                            className="rounded-2xl px-4 py-3 flex flex-col gap-1.5"
                            style={{ background: tc.pillBg, border: `1px solid ${tc.border}` }}
                        >
                            <span
                                className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest"
                                style={{ color: tc.color }}
                            >
                                <MessageOutlined />
                                Reason
                            </span>
                            <p className="m-0 text-[13px] leading-relaxed" style={{ color: tc.color }}>
                                {record.description}
                            </p>
                        </div>
                    )}

                    <div className="flex justify-end pt-0.5">
                        <Button onClick={onClose} className="rounded-lg !border-gray-200 !text-[#667085]">
                            Close
                        </Button>
                    </div>

                </div>
            )}
        </Modal>
    )
}

export default LeaveRequestModal