local addonName, ledger = ...
local metadata = C_AddOns and C_AddOns.GetAddOnMetadata or GetAddOnMetadata
local addonVersion = metadata and metadata(addonName, "Version") or "1.8.0"
local EQUIPMENT_SLOTS = { 1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18 }
local WAIT_SECONDS = 0.4
local MAX_ATTEMPTS = 11
local STAT_FIELDS = {
    { key = "SPELL_POWER", field = "sp" },
    { key = "INTELLECT", field = "int" },
    { key = "STAMINA", field = "sta" },
}

local function clean(text)
    return text:gsub("|c%x%x%x%x%x%x%x%x", ""):gsub("|r", ""):gsub("%c", " ")
end

local function quote(text)
    return '"' .. clean(text):gsub("\\", "\\\\"):gsub('"', '\\"') .. '"'
end

local function readable(value)
    return not issecretvalue or not issecretvalue(value)
end

local function hasRealmName(value)
    return readable(value) and type(value) == "string" and value:find("%S") ~= nil
end

local function playerRealm()
    local realm = GetRealmName()
    if hasRealmName(realm) then return realm end

    if UnitFullName then
        local _, unitRealm = UnitFullName("player")
        if hasRealmName(unitRealm) then return unitRealm end
    end

    if GetNormalizedRealmName then
        local normalizedRealm = GetNormalizedRealmName()
        if hasRealmName(normalizedRealm) then return normalizedRealm end
    end

    return "Unbekannt"
end

local function readTooltip(slot, link)
    if not C_TooltipInfo then return nil end
    local ok, tooltip
    if C_TooltipInfo.GetInventoryItem then
        ok, tooltip = pcall(C_TooltipInfo.GetInventoryItem, "player", slot)
        if ok and tooltip and tooltip.lines and #tooltip.lines > 0 then return tooltip end
    end
    if C_TooltipInfo.GetHyperlink then
        ok, tooltip = pcall(C_TooltipInfo.GetHyperlink, link)
        if ok and tooltip and tooltip.lines and #tooltip.lines > 0 then return tooltip end
    end
end

local function serializeItem(slot, itemID, name, equipLocation, stats, tooltip)
    local fields = {
        '"slot":' .. slot,
        '"id":' .. itemID,
        '"name":' .. quote(name),
        '"two":' .. tostring(equipLocation == "INVTYPE_2HWEAPON"),
    }

    for _, stat in ipairs(STAT_FIELDS) do
        local key = "ITEM_MOD_" .. stat.key
        local value = stats and (stats[key .. "_SHORT"] or stats[key])
        if readable(value) and type(value) == "number" and value == value and math.abs(value) < math.huge then
            fields[#fields + 1] = '"' .. stat.field .. '":' .. value
        end
    end

    local lines = {}
    if tooltip then
        for _, line in ipairs(tooltip.lines) do
            local raw = line.leftText
            if readable(raw) and type(raw) == "string" then
                local text = clean(raw)
                if #text <= 1024 and (text:find("^%s*%+%d") or text:find("^%s*Equip:")
                    or text:find("^%s*Anlegen:") or text:find("^%s*Angelegt:")) then
                    lines[#lines + 1] = quote(text)
                end
            end
        end
    end

    fields[#fields + 1] = '"lines":[' .. table.concat(lines, ",") .. ']'
    fields[#fields + 1] = '"loaded":' .. tostring(stats ~= nil and tooltip ~= nil)
    return "{" .. table.concat(fields, ",") .. "}"
end

local function readSlot(slot)
    local link = GetInventoryItemLink("player", slot)
    local itemID = GetInventoryItemID("player", slot)
    if not itemID and link then itemID = tonumber(link:match("item:(%d+)")) end
    if not itemID and not link then return nil, false, false end

    if not link or not itemID then return nil, true, true, itemID end
    local name, _, _, _, _, _, _, _, equipLocation = C_Item.GetItemInfo(link)
    if not name or not equipLocation then return nil, true, true, itemID end

    local statsOK, stats = pcall(C_Item.GetItemStats, link)
    if not statsOK or type(stats) ~= "table" then stats = nil end
    local tooltip = readTooltip(slot, link)
    return serializeItem(slot, itemID, name, equipLocation, stats, tooltip), not stats or not tooltip, false, itemID
end

-- Optional snapshot only. Do not query banks or send anything over the network.
local targets = {
    13968,19108,22267,272406,18681,12543,22231,22268,13170,13253,22403,944,18534,
    13937,13938,18316,19310,19050,11782,280057,272411,272438,11662,18405,14152,22383,
    16682,16683,16684,16685,16686,16687,16688,16689,
    226929,226930,226931,226932,226933,226934,226935,226936,
    280455,278495,280454,278539,280450,278210,280451,278389,280452,
    278395,278304,17067,278226,278659,280453,19595
}
ledger.quote = quote
ledger.targets = {}
for _,id in ipairs(targets) do ledger.targets[id]=true end
local function extraProgress()
    local count = C_Item and C_Item.GetItemCount or GetItemCount
    local function has(id)
        if not count then return false end
        local ok, n = pcall(count, id, false)
        return ok and type(n) == "number" and n > 0
    end
    local equipped, owned = {}, {}
    for slot = 1, 18 do
        local id = GetInventoryItemID("player", slot)
        if id then equipped[id] = true end
    end
    for _, id in ipairs(targets) do
        if not equipped[id] and has(id) then owned[#owned+1] = id end
    end
    local access = has(16309)
    local completed = C_QuestLog and C_QuestLog.IsQuestFlaggedCompleted or IsQuestFlaggedCompleted
    if not access and completed then
        local ok, result = pcall(completed, 6502)
        access = ok and result == true
    end
    return ',"onyxia":' .. (access and "true" or "false") .. ',"owned":[' .. table.concat(owned, ",") .. ']'
end

local function capture(requested)
    local items, pending, missing = {}, 0, 0
    for _, slot in ipairs(EQUIPMENT_SLOTS) do
        local item, loading, missingIdentity, itemID = readSlot(slot)
        if item then items[#items + 1] = item end
        if missingIdentity then missing = missing + 1 end
        if loading then
            pending = pending + 1
            if itemID and not requested[itemID] and C_Item.RequestLoadItemDataByID then
                requested[itemID] = true
                pcall(C_Item.RequestLoadItemDataByID, itemID)
            end
        end
    end
    if missing > 0 or #items == 0 then return nil, pending, #items end

    local name, level, locale = UnitName("player"), UnitLevel("player"), GetLocale()
    if not name or not level or level < 1 then return nil, pending, #items end
    local success, extra = pcall(extraProgress)
    local okRaid, raids = pcall(ledger.snapshot)
    local json = '{"fl":1,"addonVersion":' .. quote(addonVersion) .. ',"name":' .. quote(name) .. ',"realm":' .. quote(playerRealm()) .. ',"level":' .. level
        .. ',"locale":' .. quote(locale) .. (success and extra or "") .. (okRaid and raids or "") .. ',"items":[' .. table.concat(items, ",") .. ']}'
    return json, pending, #items
end

ledger.capture = capture
local window, exportBox, note

local function showExport(json, itemCount, pending)
    if not window then
        window = CreateFrame("Frame", "FrostLedgerExport", UIParent, "BackdropTemplate")
        window:SetSize(math.min(526, UIParent:GetWidth() - 24), 182)
        window:SetPoint("CENTER")
        window:SetFrameStrata("DIALOG")
        window:SetBackdrop({ bgFile = "Interface/Buttons/WHITE8X8" })
        window:SetBackdropColor(.045, .08, .14, .98)
        tinsert(UISpecialFrames, "FrostLedgerExport")

        local title = window:CreateFontString(nil, "OVERLAY", "GameFontNormalLarge")
        title:SetPoint("TOP", 0, -20)
        title:SetText("Mage Atlas · Ausrüstung exportieren")

        exportBox = CreateFrame("EditBox", nil, window, "InputBoxTemplate")
        exportBox:SetHeight(32)
        exportBox:SetPoint("LEFT", window, "LEFT", 26, 13)
        exportBox:SetPoint("RIGHT", window, "RIGHT", -26, 13)
        exportBox:SetAutoFocus(false)
        exportBox:SetMaxLetters(0)
        exportBox:SetScript("OnEscapePressed", function() window:Hide() end)
        exportBox:SetScript("OnEnterPressed", function() exportBox:HighlightText() end)

        note = window:CreateFontString(nil, "OVERLAY", "GameFontHighlight")
        note:SetPoint("BOTTOMLEFT", 22, 38)
        note:SetPoint("BOTTOMRIGHT", -22, 38)
        note:SetJustifyH("CENTER")

        local help = window:CreateFontString(nil, "OVERLAY", "GameFontHighlightSmall")
        help:SetPoint("BOTTOM", 0, 17)
        help:SetText("Strg+A, Strg+C · Auf der Website unter „Gear importieren“ einfügen.")

        local close = CreateFrame("Button", nil, window, "UIPanelCloseButton")
        close:SetPoint("TOPRIGHT")
        close:SetScript("OnClick", function() window:Hide() end)
        window:SetScript("OnHide", function()
            exportBox:ClearFocus()
            exportBox:SetText("")
        end)
    end

    if pending > 0 then
        note:SetText(itemCount .. " Items · Bei " .. pending .. " Items sind die Werte teilweise offen.")
    else
        note:SetText(itemCount .. " angelegt · Setziele und Onyxia geprüft")
    end
    window:Show()
    exportBox:SetText(json)
    if exportBox:GetText() ~= json then
        window:Hide()
        print("Mage Atlas: Der Export wurde gekürzt. Bitte erneut versuchen.")
        return
    end
    exportBox:SetFocus()
    exportBox:HighlightText()
end

local currentRequest

local function exportEquipment()
    if InCombatLockdown() then
        print("Mage Atlas: Bitte nach dem Kampf exportieren.")
        return
    end
    if window then window:Hide() end
    local request = {}
    currentRequest = request

    local function attempt(number)
        if currentRequest ~= request then return end
        if InCombatLockdown() then
            print("Mage Atlas: Export unterbrochen. Bitte nach dem Kampf erneut versuchen.")
            return
        end
        local ok, json, pending, itemCount = pcall(capture, request)
        if not ok then
            print("Mage Atlas: Ausrüstung konnte nicht gelesen werden. " .. tostring(json))
        elseif pending > 0 and number < MAX_ATTEMPTS then
            if number == 1 then print("Mage Atlas: Warte auf Itemdaten …") end
            C_Timer.After(WAIT_SECONDS, function() attempt(number + 1) end)
        elseif json then
            showExport(json, itemCount, pending)
        elseif pending > 0 then
            print("Mage Atlas: Ein ausgerüstetes Item ist noch nicht verfügbar. Bitte erneut /mageatlas eingeben.")
        else
            print("Mage Atlas: Keine vollständige Ausrüstung gefunden.")
        end
    end

    attempt(1)
end

SLASH_FROSTLEDGER3 = "/mageatlas"
SLASH_FROSTLEDGER4 = "/matlas"
SLASH_FROSTLEDGER1 = "/fledger"
SLASH_FROSTLEDGER2 = "/frostledger"
SlashCmdList.FROSTLEDGER = function(msg)
    if not ledger.command(msg:lower()) then exportEquipment() end
end

local function createMinimapButton()
    local button = CreateFrame("Button", "FrostLedgerMinimapButton", Minimap)
    button:SetSize(26, 26)
    button:SetPoint("CENTER", Minimap, "CENTER", -59, -46)
    button:SetFrameLevel(Minimap:GetFrameLevel() + 8)
    button:RegisterForClicks("LeftButtonUp")
    button:SetScript("OnClick", exportEquipment)

    local icon = button:CreateTexture(nil, "ARTWORK")
    icon:SetSize(17, 17)
    icon:SetPoint("CENTER")
    icon:SetTexture("Interface/Icons/Spell_Frost_FrostBolt02")
    icon:SetTexCoord(.08, .92, .08, .92)

    local border = button:CreateTexture(nil, "OVERLAY")
    border:SetTexture("Interface/Minimap/MiniMap-TrackingBorder")
    border:SetSize(46, 46)
    border:SetPoint("TOPLEFT", button, "TOPLEFT", 0, 0)
    button:SetHighlightTexture("Interface/Minimap/UI-Minimap-ZoomButton-Highlight", "ADD")

    button:SetScript("OnEnter", function(self)
        GameTooltip:SetOwner(self, "ANCHOR_LEFT")
        GameTooltip:SetText("Mage Atlas")
        GameTooltip:AddLine("Linksklick: Ausrüstung exportieren", 1, 1, 1)
        GameTooltip:AddLine("/mageatlas help · Loot & Vergleich", .6,.8,1)
        GameTooltip:Show()
    end)
    button:SetScript("OnLeave", function(self)
        if GameTooltip:IsOwned(self) then GameTooltip:Hide() end
    end)
end

if Minimap then createMinimapButton() end
