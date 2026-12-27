import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  MessageCircle, Plus, Send, Paperclip, Users, UserPlus, Info, Trash2, ArrowRight, Search, CheckSquare, Square, X, Check, Radio, Inbox, ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { useList, useQuery, useData } from '../../contexts/DataContext.jsx';
import { exec, getTransportMode, getAccessToken, getWebSocketUrl, operationMap } from '../../api/client.js';
import { PageHeader, SectionCard, Button, Badge, Avatar, DetailGrid, EmptyState } from '../../design-system/primitives.jsx';
import { Modal, useConfirm } from '../../design-system/overlays.jsx';
import { SegmentedControl } from '../../design-system/data.jsx';
import { SearchInput } from '../../design-system/form.jsx';
import { useToast } from '../../design-system/toast.jsx';
import { SmartForm } from '../../components/SmartForm.jsx';
import { FormModal } from '../../components/common.jsx';
import { formatDateTime, toPersianDigits } from '../../utils/format.js';

export default function MessengerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRoomParam = searchParams.get('room') || '';
  const [roomsMode, setRoomsMode] = useState('rooms'); // rooms | inbox
  const [activeRoomId, setActiveRoomId] = useState(initialRoomParam);
  const [mobileRoomOpen, setMobileRoomOpen] = useState(Boolean(initialRoomParam));
  const [roomSearch, setRoomSearch] = useState('');
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [newPrivateOpen, setNewPrivateOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [selectMode, setSelectMode] = useState(false);
  const [selectedMsgIds, setSelectedMsgIds] = useState([]);
  const [wsRoomState, setWsRoomState] = useState('idle');
  const [wsHistoryState, setWsHistoryState] = useState('idle');
  const [roomApiResult, setRoomApiResult] = useState(null);
  const [historyApiResult, setHistoryApiResult] = useState(null);

  const data = useData();
  const toast = useToast();
  const user = useAuth().user;

  const roomsQ = useList('getchat_rooms');
  const inboxQ = useList('getchat_rooms_inbox');
  const groupStatusQ = useQuery('getchat_rooms_groups_status', { ttl: 20000 });
  const msgQ = useList('getchat_rooms_id_messages', { params: { id: activeRoomId }, enabled: Boolean(activeRoomId), ttl: 5000 });

  const allRooms = roomsMode === 'inbox' ? inboxQ.items : roomsQ.items;
  const filteredRooms = useMemo(() => allRooms.filter((r) => {
    if (!roomSearch.trim()) return true;
    return (r.name || r.title || '').includes(roomSearch.trim());
  }), [allRooms, roomSearch]);

  const activeRoom = useMemo(
    () => allRooms.find((r) => r.id === activeRoomId) || roomsQ.items.find((r) => r.id === activeRoomId) || inboxQ.items.find((r) => r.id === activeRoomId),
    [allRooms, roomsQ.items, inboxQ.items, activeRoomId],
  );

  // Sync ?room= query param from Vendors page or global search
  useEffect(() => {
    const roomParam = searchParams.get('room');
    if (roomParam) { setActiveRoomId(roomParam); setMobileRoomOpen(true); }
  }, [searchParams]);

  // Auto-select first room on desktop if none chosen (but respect mobile initial list view)
  useEffect(() => {
    if (!activeRoomId && roomsQ.items.length && !initialRoomParam && window.innerWidth > 900) {
      setActiveRoomId(roomsQ.items[0].id);
    }
  }, [roomsQ.items, activeRoomId, initialRoomParam]);

  const myId = user?.id || user?.pk || '';

  // WS / mock-bus sync for room history (`ws_chat_room`) and sidebar (`ws_chat_history`)
  useEffect(() => {
    let cancelled = false;
    const isMock = getTransportMode() === 'mock';
    if (isMock) {
      let unsubRoom = null;
      let unsubHistory = null;
      import('../../api/mockServer.js').then((m) => {
        if (cancelled) return;
        setWsRoomState('mock');
        setWsHistoryState('mock');
        unsubRoom = m.subscribeMock((evt) => {
          if (evt?.type === 'message' && evt.message?.room_id === activeRoomId) msgQ.refetch();
          else if (evt?.type === 'reset') msgQ.refetch();
        });
        unsubHistory = m.subscribeMock((evt) => {
          if (evt?.type === 'message') { roomsQ.refetch(); inboxQ.refetch(); }
        });
      }).catch(() => {});
      return () => {
        cancelled = true;
        unsubRoom?.(); unsubHistory?.();
      };
    }
    // Live WebSocket channels per OpenAPI (`ws_chat_room` and `ws_chat_history`, query param token)
    let wsRoom = null;
    let wsHistory = null;
    if (activeRoomId) {
      try {
        setWsRoomState('connecting');
        wsRoom = new WebSocket(getWebSocketUrl(operationMap.ws_chat_room.path.replace('{room_id}', encodeURIComponent(activeRoomId)), { token: getAccessToken() }));
        wsRoom.onopen = () => !cancelled && setWsRoomState('open');
        wsRoom.onclose = () => !cancelled && setWsRoomState('closed');
        wsRoom.onerror = () => !cancelled && setWsRoomState('error');
        wsRoom.onmessage = () => !cancelled && msgQ.refetch();
      } catch { setWsRoomState('error'); }
    }
    try {
      wsHistory = new WebSocket(getWebSocketUrl(operationMap.ws_chat_history.path, { token: getAccessToken() }));
      wsHistory.onopen = () => !cancelled && setWsHistoryState('open');
      wsHistory.onclose = () => !cancelled && setWsHistoryState('closed');
      wsHistory.onerror = () => !cancelled && setWsHistoryState('error');
      wsHistory.onmessage = () => { if (!cancelled) { roomsQ.refetch(); inboxQ.refetch(); } };
    } catch { setWsHistoryState('error'); }
    return () => {
      cancelled = true;
      try { wsRoom?.close(); } catch { /* noop */ }
      try { wsHistory?.close(); } catch { /* noop */ }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRoomId]);

  const selectRoom = (room) => {
    setActiveRoomId(room.id);
    setMobileRoomOpen(true);
    setSelectMode(false); setSelectedMsgIds([]);
    setSearchParams({ room: room.id }, { replace: true });
  };

  const handleSend = async (text) => {
    if (!text.trim() || !activeRoomId) return;
    try {
      await data.mutate('postchat_messages', { body: { room_id: activeRoomId, content: text.trim() } }, { toast: false, successMessage: '' });
      msgQ.refetch();
      roomsQ.refetch();
      inboxQ.refetch();
    } catch (e) { toast.error(e?.message || 'ارسال پیام انجام نشد.'); }
  };

  const handleAttach = async (file) => {
    if (!file || !activeRoomId) return;
    if (file.size > 3 * 1024 * 1024) { toast.error('حجم فایل پیوست باید کمتر از ۳ مگابایت باشد.'); return; }
    try {
      const fd = new FormData();
      fd.append('room_id', activeRoomId);
      fd.append('file', file, file.name);
      await exec('postchat_attachments', { body: fd, multipart: true });
      msgQ.refetch(); roomsQ.refetch();
      toast.success('فایل پیوست ارسال شد.');
    } catch (e) { toast.error(e?.message || 'ارسال فایل ناموفق بود.'); }
  };

  const deleteSelectedMessages = async () => {
    if (!selectedMsgIds.length) return;
    try {
      await data.mutate('deletechat_messages', { body: { message_ids: selectedMsgIds } }, { successMessage: 'پیام‌های انتخاب‌شده پاک شدند.' });
      setSelectedMsgIds([]); setSelectMode(false);
      msgQ.refetch();
    } catch (e) { toast.error(e?.message || 'پاک کردن پیام‌ها انجام نشد.'); }
  };

  const deleteRoom = async () => {
    if (!activeRoom) return;
    const isGroup = activeRoom.room_type === 'group';
    try {
      if (isGroup) {
        await data.mutate('deletechat_rooms_id', { pathParams: { id: activeRoom.id } });
      } else {
        await data.mutate('deletechat_rooms_private', { body: { room_id: activeRoom.id } });
      }
      setActiveRoomId(''); setInfoOpen(false); setMobileRoomOpen(false);
      setSearchParams({}, { replace: true });
      roomsQ.refetch(); inboxQ.refetch();
    } catch (e) { toast.error(e?.message || 'حذف اتاق گفتگو انجام نشد.'); }
  };

  const toggleSelectMsg = (id) => setSelectedMsgIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  return (
    <div className="stack-lg">
      <PageHeader
        title="پیام‌رسان همسایه‌ها"
        subtitle="گفتگوی خصوصی و گروهی ساختمان در یک فضای امن و یکپارچه"
        icon={MessageCircle}
        actions={<>
          <Badge tone={wsRoomState === 'open' || wsRoomState === 'mock' ? 'mint' : wsRoomState === 'connecting' ? 'amber' : 'gray'} dot>
            {wsRoomState === 'mock' ? 'کانال لحظه‌ای (حالت آزمایشی)' : wsRoomState === 'open' ? 'وب‌سوکت متصل' : 'سرویس پیام REST'}
          </Badge>
        </>}
      />

      <div className={`messenger-shell ${mobileRoomOpen && activeRoomId ? 'room-open' : ''}`}>
        {/* Rooms sidebar */}
        <aside className="rooms-pane">
          <div className="rooms-pane-head stack">
            <div className="between">
              <SegmentedControl
                options={[{ value: 'rooms', label: 'گفتگوهای من' }, { value: 'inbox', label: 'صندوق ورودی' }]}
                value={roomsMode} onChange={setRoomsMode}
              />
            </div>
            <div className="row gap-6">
              <Button size="sm" variant="primary" icon={UserPlus} fullWidth onClick={() => setNewPrivateOpen(true)}>چت خصوصی</Button>
              <Button size="sm" variant="soft" icon={Users} fullWidth onClick={() => setCreateGroupOpen(true)}>ساخت گروه</Button>
            </div>
            <SearchInput value={roomSearch} onChange={setRoomSearch} placeholder="جست‌وجوی نام اتاق..." size="sm" />
            {groupStatusQ.data && (
              <div className="muted small" style={{ fontSize: 10.5 }}>
                وضعیت گروه‌های ساختمانی: {groupStatusQ.data.exists ? 'دارای گروه فعال' : 'گروهی ساخته نشده است'} • خروجی سرویس groups/status
              </div>
            )}
          </div>

          <div className="rooms-list">
            {filteredRooms.length === 0 ? (
              <div className="text-center" style={{ padding: 24 }}><p className="muted small">گفتگویی یافت نشد.</p></div>
            ) : filteredRooms.map((room) => {
              const isGroup = room.room_type === 'group';
              const last = room.last_message;
              return (
                <button key={room.id} type="button" className={`room-item ${room.id === activeRoomId ? 'active' : ''}`} onClick={() => selectRoom(room)}>
                  <Avatar name={room.name || room.title} size="md" color={isGroup ? 'var(--primary)' : undefined} />
                  <div className="room-copy">
                    <div className="room-title">{room.name || room.title}</div>
                    <div className="room-last">{last?.content || (isGroup ? 'گروه همسایگان و اعضای ساختمان' : 'گفتگوی خصوصی یک‌به‌یک')}</div>
                  </div>
                  <div className="room-meta">
                    {room.unread_count ? <span className="room-unread">{toPersianDigits(room.unread_count)}</span> : null}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Active chat pane */}
        <section className="chat-pane">
          {!activeRoomId ? (
            <EmptyState
              icon={MessageCircle} title="یک گفتگو را انتخاب کنید"
              description="از فهرست سمت راست یک گروه یا مخاطب خصوصی انتخاب کنید، یا گفتگوی جدید بسازید."
              action={<Button variant="primary" icon={UserPlus} onClick={() => setNewPrivateOpen(true)}>شروع گفتگوی جدید</Button>}
            />
          ) : (
            <>
              <div className="chat-pane-head">
                <div className="row gap-10 align-center">
                  <button type="button" className="btn btn-soft btn-sm" onClick={() => { setMobileRoomOpen(false); setSearchParams({}, { replace: true }); }} title="بازگشت به فهرست اتاق‌ها">
                    <ArrowRight size={16} />
                  </button>
                  <Avatar name={activeRoom?.name || activeRoom?.title} size="md" />
                  <div>
                    <div className="fw-800 fs-14">{activeRoom?.name || activeRoom?.title || 'گفتگو'}</div>
                    <div className="muted small" style={{ fontSize: 11 }}>
                      {activeRoom?.room_type === 'group' ? 'گفتگوی گروهی ساختمان' : 'گفتگوی خصوصی'} • {wsRoomState === 'mock' ? 'همگام‌سازی زنده آزمایشی' : 'پلتفرم پیام‌رسان'}
                    </div>
                  </div>
                </div>

                <div className="row gap-6 wrap">
                  {selectMode ? (
                    <>
                      <span className="small muted">{toPersianDigits(selectedMsgIds.length)} انتخاب شده</span>
                      <Button size="xs" variant="danger" icon={Trash2} onClick={deleteSelectedMessages}>پاک کردن</Button>
                      <Button size="xs" variant="soft" icon={X} onClick={() => { setSelectMode(false); setSelectedMsgIds([]); }}>انصراف</Button>
                    </>
                  ) : (
                    <>
                      <Button size="xs" variant="soft" icon={CheckSquare} onClick={() => setSelectMode(true)}>انتخاب پیام</Button>
                      <Button size="xs" variant="soft" icon={Info} onClick={() => setInfoOpen(true)}>اطلاعات گفتگو</Button>
                    </>
                  )}
                </div>
              </div>

              <div className="messages-list">
                {msgQ.loading && !msgQ.items.length ? (
                  <p className="muted small text-center">در حال دریافت تاریخچه پیام‌ها...</p>
                ) : msgQ.items.length === 0 ? (
                  <div style={{ margin: 'auto', textAlign: 'center' }} className="muted small">
                    <p>هنوز پیامی در این گفتگو رد و بدل نشده است.</p>
                    <p className="mt-4">اولین پیام را بنویسید و ارسال کنید!</p>
                  </div>
                ) : msgQ.items.map((m) => {
                  const senderId = m.sender?.id || m.user_id || m.sender_id;
                  const isMine = Boolean(myId && senderId === myId);
                  const checked = selectedMsgIds.includes(m.id);
                  const isDataImg = typeof m.attachment === 'string' && m.attachment.startsWith('data:image');
                  return (
                    <div key={m.id} className={`msg-row ${isMine ? 'me' : 'other'}`} onClick={() => selectMode && toggleSelectMsg(m.id)} style={{ cursor: selectMode ? 'pointer' : 'default' }}>
                      {selectMode && (
                        <span className={`msg-select-check ${checked ? 'checked' : ''}`}>{checked && <Check size={12} color="var(--white)" style={{ display: 'block', margin: 2 }} />}</span>
                      )}
                      {!isMine && <Avatar name={`${m.sender?.first_name || ''} ${m.sender?.last_name || ''}`} size="xs" />}
                      <div className="msg-bubble">
                        {!isMine && <div className="msg-sender-name">{[m.sender?.first_name, m.sender?.last_name].filter(Boolean).join(' ') || 'همسایه'}</div>}
                        {m.attachment && (
                          isDataImg
                            ? <img src={m.attachment} alt="تصویر ارسال‌شده" className="msg-attachment-img" />
                            : <div className="small mb-4" style={{ opacity: 0.9 }}>📎 {m.attachment_name || 'فایل پیوست'}</div>
                        )}
                        {m.content && <div>{m.content}</div>}
                        <div className="msg-meta">
                          <span>{m.created_at ? new Date(m.created_at).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                          {isMine && <span>✓✓</span>}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <ChatComposer onSend={handleSend} onAttach={handleAttach} />
            </>
          )}
        </section>
      </div>

      {/* Group creation via POST /chat/rooms/groups/ (passes name + optional apartment_id) */}
      <Modal open={createGroupOpen} onClose={() => setCreateGroupOpen(false)} title="ساخت گروه جدید ساختمان" size="sm">
        <GroupForm onDone={(room) => { setCreateGroupOpen(false); roomsQ.refetch(); inboxQ.refetch(); if (room?.id) selectRoom(room); }} />
      </Modal>

      {/* Private chat via getchat_members + POST /chat/rooms/private/ */}
      <NewPrivateModal open={newPrivateOpen} onClose={() => setNewPrivateOpen(false)} onDone={(room) => { setNewPrivateOpen(false); roomsQ.refetch(); inboxQ.refetch(); if (room?.id) selectRoom(room); }} />

      {/* Room info modal: calls GET /chat/rooms/{id}/, /info/, /private/ */}
      <Modal open={infoOpen} onClose={() => setInfoOpen(false)} title="اطلاعات و جزئیات اتاق گفتگو" size="md" description="اطلاعات دقیق دریافت‌شده از سرویس‌های رسمی OpenAPI چت">
        {infoOpen && activeRoom && <RoomInfoBox room={activeRoom} wsRoomState={wsRoomState} wsHistoryState={wsHistoryState} onDeleteRoom={deleteRoom} />}
      </Modal>
    </div>
  );
}

function ChatComposer({ onSend, onAttach }) {
  const [text, setText] = useState('');
  const fileRef = useRef(null);
  const submit = (e) => {
    e?.preventDefault?.();
    if (!text.trim()) return;
    onSend(text);
    setText('');
  };
  return (
    <form className="chat-composer" onSubmit={submit}>
      <button type="button" className="btn btn-soft btn-md" style={{ borderRadius: '50%', width: 44, height: 44, padding: 0 }} onClick={() => fileRef.current?.click()} title="ارسال پیوست فایل (POST /chat/attachments/)">
        <Paperclip size={19} />
      </button>
      <input ref={fileRef} type="file" hidden accept="image/*,.pdf,.txt,.doc,.docx" onChange={(e) => { const f = e.target.files?.[0]; if (f) onAttach(f); e.target.value = ''; }} />
      <textarea
        value={text} onChange={(e) => setText(e.target.value)}
        placeholder="پیام خود را بنویسید..."
        rows={1}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(e); } }}
      />
      <button type="submit" className="btn btn-primary btn-md" style={{ borderRadius: '50%', width: 44, height: 44, padding: 0 }} title="ارسال پیام" disabled={!text.trim()}>
        <Send size={19} style={{ transform: 'rotate(180deg)' }} />
      </button>
    </form>
  );
}

function GroupForm({ onDone }) {
  const { contexts } = useAuth();
  const aptOptions = useMemo(() => {
    const seen = new Map();
    for (const c of contexts) if (c.apartment_id && !seen.has(c.apartment_id)) seen.set(c.apartment_id, { value: c.apartment_id, label: c.title });
    return [...seen.values()];
  }, [contexts]);
  return (
    <SmartForm
      operation="postchat_rooms_groups"
      fields={[
        { name: 'name', label: 'نام گروه', required: true, full: true, placeholder: 'مثلاً گروه واحدهای طبقه دوم' },
        ...(aptOptions.length ? [{ name: 'apartment_id', label: 'ساختمان مرتبط (اختیاری)', type: 'select', options: aptOptions, full: true }] : []),
      ]}
      onSuccess={(res) => onDone(res?.data)}
    />
  );
}

function NewPrivateModal({ open, onClose, onDone }) {
  const membersQ = useList('getchat_members', { enabled: open });
  const data = useData();
  const toast = useToast();
  const [busyId, setBusyId] = useState('');

  const start = async (userId) => {
    setBusyId(userId);
    try {
      const res = await data.mutate('postchat_rooms_private', { body: { user_id: userId } });
      onDone(res?.data);
    } catch (e) { toast.error(e?.message || 'ساخت اتاق خصوصی انجام نشد.'); }
    finally { setBusyId(''); }
  };

  return (
    <Modal open={open} onClose={onClose} title="شروع گفتگوی خصوصی با همسایه" description="فهرست اعضا از GET /chat/members/ و ساخت اتاق از POST /chat/rooms/private/">
      <div className="stack">
        {membersQ.loading ? <p className="muted small">در حال دریافت فهرست همسایه‌ها...</p> : membersQ.items.map((m) => (
          <div key={m.id} className="row between card" style={{ padding: '10px 14px' }}>
            <div className="row gap-10">
              <Avatar name={m.name || `${m.first_name} ${m.last_name}`} size="sm" />
              <div>
                <div className="fw-700 fs-13">{m.full_name || m.name}</div>
                <div className="muted small ltr">{m.phone_number}</div>
              </div>
            </div>
            <Button size="sm" variant="soft" loading={busyId === m.id} onClick={() => start(m.id)}>گفتگو</Button>
          </div>
        ))}
      </div>
    </Modal>
  );
}

function RoomInfoBox({ room, wsRoomState, wsHistoryState, onDeleteRoom }) {
  const isGroup = room.room_type === 'group';
  const baseQ = useQuery('getchat_rooms_id', { params: { id: room.id }, enabled: true });
  const infoQ = useQuery('getchat_rooms_id_info', { params: { id: room.id }, enabled: true });
  const privQ = useQuery('getchat_rooms_id_private', { params: { id: room.id }, enabled: !isGroup });
  return (
    <div className="stack">
      <DetailGrid data={{ ...(baseQ.data || {}), ...(infoQ.data || {}) }} fields={[
        { key: 'name', label: 'نام اتاق' },
        { key: 'room_type', label: 'نوع گفتگو', render: (d) => d.room_type === 'group' ? 'گروهی' : 'خصوصی' },
        { key: 'members_count', label: 'تعداد اعضا (در گروه)' },
        { key: 'id', label: 'شناسه اتاق', full: true },
      ]} />
      {wsHistoryState && <div className="small muted">کانال تاریخچه/سایدبار WebSocket ({operationMap.ws_chat_history.path}): {wsHistoryState === 'mock' ? 'حالت آزمایشی' : wsHistoryState}</div>}
      {wsRoomState && <div className="small muted">کانال اتاق WebSocket ({operationMap.ws_chat_room.path}): {wsRoomState === 'mock' ? 'حالت آزمایشی' : wsRoomState}</div>}
      {privQ.data && <div className="small muted">اطلاعات گفتگوی خصوصی (/private/) دریافت شد.</div>}
      <div className="row justify-end">
        <Button variant="danger-soft" size="sm" icon={Trash2} onClick={onDeleteRoom} confirmMessage="حذف">
          {isGroup ? 'حذف این گروه' : 'حذف و بستن گفتگوی خصوصی'}
        </Button>
      </div>
    </div>
  );
}
