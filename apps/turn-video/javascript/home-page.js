'use strict';

const release=require('./kit/amn-spec.json');
const copy={
 title:'TCsF 转向视频 Beta',
 edition:'测试版',
 statusLabel:'当前状态',
 guideLabel:'使用说明',
 instruction1:'打灯显示对应侧摄画面，关灯自动收起。',
 instruction2:'前台和后台共用一个开关，原厂泊车优先。',
 required:'须配备原厂 360° 全景影像，且车辆处于点火运行状态。',
 notice:'本软件由TCsF制作并免费分享，如果您付费才拿到此软件，请向卖家申请退款。',
 social:'抖音 / 小红书：搜索TCsF并关注获取更多免费开源资源'
};

function draw(c,status,on){
 const ink='#f1f2f4',soft='#c0c4cc',muted='#a5abb6',literal={literal:true};
 c.fillRect(0,0,1600,514,'#121419');

 c.text(copy.title,74,79,48,ink,literal);
 c.text(copy.edition+' · v'+release.version,74,122,24,muted,literal);

 c.roundRect(74,155,1452,238,14,'#1b1e25');
 c.fillRect(762,193,1,159,'#373b44');

 c.roundRect(114,199,85,85,12,'#272b33');
 const accent=on?'#ee8794':'#a0a7b2';
 c.roundRect(133,226,37,27,4,accent);
 c.roundRect(136,229,31,21,2,'#272b33');
 c.roundRect(171,231,9,17,2,accent);
 c.text(copy.statusLabel,223,216,23,muted,literal);
 c.text(status,222,277,52,ink,literal);

 c.text(copy.guideLabel,816,216,24,muted,literal);
 c.text(copy.instruction1,816,260,28,soft,literal);
 c.text(copy.instruction2,816,307,28,soft,literal);
 c.text(copy.required,816,354,25,'#e9a6ae',literal);

 c.fillRect(74,424,1452,1,'#30343c');
 let size=23,gap=22;
 const measure=s=>c.textWidth(s,size,literal);
 while(size>19&&measure(copy.notice)+measure(copy.social)+gap*2+1>1452)size--;
 let x=74;
 x+=c.text(copy.notice,x,468,size,'#ec9aa2',literal)+gap;
 c.fillRect(x,451,1,21,'#515560');
 c.text(copy.social,x+gap+1,468,size,muted,literal);
 return c;
}
module.exports={copy,draw};
