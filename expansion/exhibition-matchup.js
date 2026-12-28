/* Exhibition Game • offline matchup room. Keep GameMaker's instances, input,
 * player shaders and event handlers. Only the presentation changes. */
(function (root) {
  'use strict';
  const game = root.JSON_game;
  const room = game?.GMRooms?.find(r => r?.pName === 'rm_exhibition');
  const controller = game?.GMObjects?.find(o => o?.pName === 'obj_rm_exhibition');
  if (!room?.pInstances || !controller || !root.RBC27 || root.RBUExhibitionMatchup) return;

  // All positions use the game's 480 x 270 GUI, including on letterboxed phones.
  const ID = {
    title: 100784, back: 100785, awayPlayer: 100786, homePlayer: 100787,
    ballLabel: 100788, uniforms: 100789, ball: 100790, awayKit: 100791,
    homeKit: 100792, awayTeam: 100793, homeTeam: 100794, settings: 100796,
    awayControl: 100797, homeControl: 100798, play: 100799, p2: 100800,
    p1: 100801, ready: 100802, awayRoster: 100803, homeRoster: 100804,
    stadium: 109904, level: 109905, sim: 109906
  };
  const slots = new Map(room.pInstances.map(slot => [slot.id, slot]));
  const kinds = new Set();
  for (const id of Object.values(ID)) {
    if (!slots.has(id)) return; // A different room revision keeps its original layout.
    const kind = game.GMObjects[slots.get(id).index];
    if (typeof kind?.DrawGUI !== 'function') return;
    if (id !== ID.awayPlayer && id !== ID.homePlayer) kinds.add(kind);
  }

  // GameMaker colours are BGR integers. Convert the palette once, outside Draw.
  const rgb = n => ((n & 255) << 16) | (n & 0xff00) | (n >>> 16);
  const white = 0xffffff, ink = rgb(0x090e25), muted = rgb(0xabbada);
  const gold = rgb(0xffdb83), cyan = rgb(0x6ee6ff), lilac = rgb(0xcfacff);
  const edge = rgb(0x647ba7), sky = rgb(0x16244a), shadow = rgb(0x06091b);
  const paint = (x,y,w,h,a,b=a,c=b,d=c) =>
    root.draw_rectangle_color(x,y,x+w,y+h,a,b,c,d,false);
  function bevel(x,y,w,h,line,top,bottom) {
    paint(x+2,y,w-4,h,line);
    paint(x,y+2,w,h-4,line);
    paint(x+2,y+1,w-4,h-2,top,top,bottom,bottom);
    paint(x+1,y+2,w-2,h-4,top,top,bottom,bottom);
  }

  // A fixed star field avoids flicker and never draws from gameplay's RNG.
  let seed = 1729;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const stars = Array.from({length: 500}, (_, i) => ({
    x: Math.floor(random()*480), y: Math.floor(random()*270),
    color: [rgb(0x556296),rgb(0x859bd7),rgb(0xafa2ef),white][i%4],
    size: i%23 === 0 ? 2 : 1
  })).filter(({x,y}) => !(x>=128 && x<=352 && y>=6 && y<=25) &&
    !(x>=207 && x<=273 && y>=37 && y<=56) &&
    !(x>=188 && x<=292 && (Math.abs(y-72)<7 || Math.abs(y-134)<7)));
  function skybox() {
    paint(0,0,480,120,ink,rgb(0x211844),rgb(0x603780),rgb(0x35205a));
    paint(0,120,480,150,rgb(0x35205a),rgb(0x603780),rgb(0x152b55),ink);
    for (let i=0; i<2; i++) {
      const x = i ? 302 : 5, accent = i ? lilac : cyan;
      bevel(x,32,173,190,i ? rgb(0x976dce) : rgb(0x4a9acb),
        i ? rgb(0x40265f) : rgb(0x193964),ink);
      paint(x+4,32,165,1.5,accent);
      paint(x+3,162,167,57,ink);
      paint(x+3,162,167,1,accent);
      paint(x+7,188,159,1,sky);
    }
    for (const star of stars) {
      const {x,y,color,size} = star;
      if (x>179 && x<301 || y<32 || y>222) {
        paint(x,y,size*.65,size*.65,color);
        if (size===2) {
          paint(x-1,y+.25,3.5,.65,color);
          paint(x+.25,y-1, .65,3.5,color);
        }
      } else if (y<160 && (x>81 && x<174 || x>306 && x<399)) {
        if (size===2) {
          paint(x-1,y,3,.7,color);
          paint(x,y-1,.7,3,color);
        } else paint(x,y,.65,.65,color);
      }
    }
    // Speed lines flank the matchup mark. A single rail groups the footer.
    for (let j=0;j<3;j++) {
      paint(190+j*5,44+j*4,27-j*4,1.5,sky,cyan,cyan,sky);
      paint(263-j,44+j*4,27-j*4,1.5,lilac,sky,sky,lilac);
    }
    paint(6,226,468,1,rgb(0x4583ad),rgb(0x8967b0),rgb(0x8967b0),rgb(0x4583ad));
  }

  function label(inst, str, x, y, width, color=white, scale=1, large=false) {
    const text = String(str || '').trim().toUpperCase();
    if (!text) return;
    root.draw_set_font(large ? root.global.gmlfnt_flex : root.global.gmlfnt_small_flex);
    root.draw_set_halign(1);
    root.draw_set_valign(1);
    const measured = root.gml_Script_string_hd_width(inst,inst,text);
    const fit = measured > 0 ? Math.min(scale,width/measured) : scale;
    root.gml_Script_draw_hd_text_transformed_color(inst,inst,x,y,text,fit,fit,0,
      color,color,color,color,1);
  }

  let board;
  function arrange(inst,other) {
    const byId = new Map(), roles = new WeakMap();
    for (const id of Object.values(ID)) {
      const item = root.yyInst(inst,other,id);
      if (!item || typeof item !== 'object') return null;
      roles.set(item,id);
      byId.set(id,item);
    }
    // Move native instances, so mouse, touch and pad navigation follow the art.
    function place(id,x,y,width) {
      const item=byId.get(id);
      item.x=x;
      item.y=y;
      if (width && item.sprite_width>0) item.image_xscale *= width/item.sprite_width;
    }
    place(ID.awayPlayer,126,98);
    place(ID.homePlayer,354,98);
    for (const id of [ID.awayPlayer,ID.homePlayer]) byId.get(id).gmlscale=6;
    place(ID.awayControl,12,50);
    place(ID.homeControl,403,50);
    place(ID.awayTeam,12,88);
    place(ID.homeTeam,403,88);
    place(ID.awayRoster,12,126);
    place(ID.homeRoster,403,126);
    place(ID.awayKit,189,82,47);
    place(ID.homeKit,244,82,47);
    place(ID.ball,203,144);
    place(ID.stadium,187,186,106);
    place(ID.sim,90,232,90);
    place(ID.level,190,232,130);
    place(ID.play,330,232,142);
    return {inst,byId,roles};
  }

  function kitTicks(side) {
    const choices = side ? root.global.rb_uni_choices_home : root.global.rb_uni_choices_away;
    if (!choices?.length) return;
    const master = root.RBC27.master();
    const selected = Number(side ? master.gmlforce_uniform_sel2 : master.gmlforce_uniform_sel1);
    const pitch = Math.min(4,46/choices.length), center=side ? 267.5 : 212.5;
    const left = center - choices.length*pitch/2;
    choices.forEach((choice,i) => paint(left+i*pitch,119,pitch*.72,2,
      Number(choice)===selected ? gold : rgb(0x7877ad)));
  }
  function teamCard(inst,side) {
    const team = side ? inst.gmlteam1 : inst.gmlteam0;
    const name = root.ds_map_find_value(team,'name');
    const mascot = Number(root.ds_map_find_value(team,'rb_high_school')) === 1 &&
      !root.RBC27HighSchools?.proSelection?.() && root.ds_map_find_value(team,'mascot');
    const x = side ? 388.5 : 91.5;
    label(inst,name,x,mascot ? 171 : 175,159,white,mascot ? .78 : .94,true);
    if (mascot) label(inst,mascot,x,182,156,side ? lilac : cyan,.8);
    for (const [j,kind] of ['Offense','Defense'].entries()) {
      const y = 197+j*14, defense = j===1;
      const value = (defense ? inst.gmldefense : inst.gmloffense)[side];
      const color = defense ? root.global.gmlc_defense : root.global.gmlc_offense;
      label(inst,root.gml_Script_s_str(inst,inst,'ui_'+kind),x-31,y,62,muted,.9);
      root.draw_sprite_ext(inst,root.YYASSET_REF(0x01000073),value,x+7,y,1,1,0,color,1);
    }
    kitTicks(side);
  }

  function drawButton(item,id) {
    const active=!!item.gmlactive, focus=active && (item.gmlhover ||
      (root.global.gmlgamepad && root.gml_Script_s_is_ui_selected(item,item)));
    const pressed=focus && item.gmlclicked, play=id===ID.play && !board.byId.get(ID.ready).visible;
    const away=id===ID.awayTeam || id===ID.awayControl || id===ID.awayRoster || id===ID.awayKit;
    const home=id===ID.homeTeam || id===ID.homeControl || id===ID.homeRoster || id===ID.homeKit;
    const accent=away ? cyan : home ? lilac : edge;
    const x=Math.round(item.x), y=Math.round(item.y)+(pressed ? 1 : 0);
    const w=Math.round(item.sprite_width), h=Math.round(item.sprite_height)-2;
    const border=focus ? white : !active ? rgb(0x424466) : play ? gold : accent;
    const top=!active ? rgb(0x24263d) : play ? rgb(0xffecab) :
      focus ? rgb(0x5256a0) : home ? rgb(0x453469) : rgb(0x24416b);
    const base=!active ? rgb(0x171b32) : play ? rgb(0xffb84c) : rgb(0x121933);
    if (!pressed) paint(x+2,y+2,w-4,h,shadow);
    bevel(x,y,w,h,border,top,base);
    const cx=x+w/2, cy=y+h/2;
    if (play) {
      label(item,'PLAY',cx-9,cy,84,ink,.95,true);
      for (let i=0;i<6;i++) paint(cx+29+i,cy-5+i,1.5,11-2*i,ink);
    } else if (id===ID.back || id===ID.settings || id===ID.ball || id===ID.ready || id===ID.play) {
      root.draw_sprite_ext(item,item.gmlimage,item.gmlimage_num,cx,cy,1,1,0,active ? white : muted,1);
    } else {
      const title=id===ID.stadium && active && item.rbeStadiumName ? "Stadium#"+item.rbeStadiumName : item.gmltext;
      const lines=String(title || "").trim().split(/\r?\n|#/);
      lines.forEach((line,i) => label(item,line,cx,cy+(i-(lines.length-1)/2)*11,w-7,
        !active ? muted : lines.length>1 && i===0 && !home && !away ? cyan : white,
        lines.length>1 && i===0 && !home && !away ? .78 : 1));
    }
  }
  function drawPart(item,id) {
    switch (id) {
      case ID.title: return label(item,item.gmltext,240,16,214,white,.94,true);
      case ID.p1: return label(item,item.gmltext+'  AWAY',45,42,64,cyan,.86);
      case ID.p2: return label(item,'HOME  '+item.gmltext,435,42,64,lilac,.86);
      case ID.uniforms: return label(item,item.gmltitle,240,72,100,white,.93);
      case ID.ballLabel: return label(item,item.gmltitle,240,134,100,white,.93);
      default: return drawButton(item,id);
    }
  }

  // The runner builds events from JSON_game at load. Bind before that point,
  // chaining the existing handlers for every other room and for native popups.
  const begin=controller.DrawGUIBegin, draw=controller.DrawGUI;
  controller.DrawGUIBegin=function(inst,other) {
    if (begin) begin.apply(this,arguments);
    if (!root.global?.gmlexhibition || !root.global.rbCollegeExhibition ||
        root.RBC27.online() || root.RBC27CareerStart?.practice?.()) {
      board=null;
      return;
    }
    if (board?.inst!==inst) board=arrange(inst,other);
    if (!board) return;
    skybox();
    label(inst,'VS',240,49,41,gold,1.15,true);
  };
  controller.DrawGUI=function(inst) {
    if (board?.inst!==inst) return draw.apply(this,arguments);
    teamCard(inst,0);
    teamCard(inst,1);
  };
  const cleanup=controller.CleanUpEvent;
  controller.CleanUpEvent=function(inst) {
    if (board?.inst===inst) board=null;
    if (cleanup) return cleanup.apply(this,arguments);
  };
  for (const kind of kinds) {
    const native=kind.DrawGUI;
    kind.DrawGUI=function(inst) {
      const id=board?.roles.get(inst);
      if (!id) return native.apply(this,arguments);
      return drawPart(inst,id);
    };
  }
  root.RBUExhibitionMatchup={
    refreshRatings() {
      const inst=board?.inst;
      if (!inst) return;
      for (let i=0;i<2;i++) {
        const team=i ? inst.gmlteam1 : inst.gmlteam0;
        const roster=i ? root.global.gmlexh_roster_p1 : root.global.gmlexh_roster_p0;
        inst.gmloffense[i]=root.gml_Script_s_get_team_offense_exh(inst,inst,team,roster);
        inst.gmldefense[i]=root.gml_Script_s_get_team_defense_exh(inst,inst,team,roster);
      }
    }
  };
})(window);
