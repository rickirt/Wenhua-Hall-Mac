#import <Foundation/Foundation.h>

// Only the remaining IDs and the last ID are saved, independent of study records.
static NSString *DajuNextWord(NSDictionary *words,NSUserDefaults *prefs){
 if(!words.count)return nil;
 NSMutableArray *ids=[[prefs arrayForKey:@"DajuRemaining"] mutableCopy];
 if(!ids.count){
  ids=words.allKeys.mutableCopy;
  for(NSUInteger n=ids.count;n>1;n--)
   [ids exchangeObjectAtIndex:n-1 withObjectAtIndex:arc4random_uniform((uint32_t)n)];
  if(ids.count>1&&[ids.lastObject isEqual:[prefs stringForKey:@"DajuLast"]])
   [ids exchangeObjectAtIndex:0 withObjectAtIndex:ids.count-1];
 }
 NSString *key=ids.lastObject;
 [ids removeLastObject];
 [prefs setObject:ids forKey:@"DajuRemaining"];
 [prefs setObject:key forKey:@"DajuLast"];
 return words[key];
}

static NSString *DajuDuration(NSInteger seconds){
 if(seconds<60)return [NSString stringWithFormat:@"%ld 秒",(long)seconds];
 return [NSString stringWithFormat:@"%ld 分钟",(long)(seconds/60)];
}

// Automatic messages describe events without exposing private note text.
static NSString *DajuEvent(NSDictionary *before,NSDictionary *now,BOOL idle){
 if([now[@"quiet"] boolValue])return nil;
 if(!before)return @"我是大橘。右键点点我，我有话想跟你说。";
 if(![before[@"project_id"] isEqual:now[@"project_id"]])return nil;
 if(idle)return @"记好了，等你回来再确认是否录入。";
 NSDictionary *r=now[@"running"];
 if([r isKindOfClass:NSDictionary.class]&&![before[@"running"] isKindOfClass:NSDictionary.class]){
  NSDictionary *starts=@{@"read":@"你陪着你一起慢慢读。",@"listen":@"你安心听。我把小铃铛捂好啦～",@"think":@"聪明的小脑瓜转起来啦。",@"write":@"好耶！写作，我最喜欢了！",@"check":@"来吧，我们来像小侦探一样核实一下。",@"discuss":@"来，分我半张书桌，我和你一起琢磨。"};
  return starts[r[@"activity"]]?:@"我在这儿陪你，咱们一起来。";
 }
 NSInteger earned=[now[@"seconds"] integerValue]-[before[@"seconds"] integerValue];
 if(earned>0){
  NSString *duration=DajuDuration(earned);
  return [NSString stringWithFormat:@"这 %@ 已经记好啦。这份投入算数的。",duration];
 }
 if([before[@"running"] isKindOfClass:NSDictionary.class]&&![r isKindOfClass:NSDictionary.class]){
  return [now[@"pending"] integerValue]>[before[@"pending"] integerValue]?@"歇一歇吧，我在书桌旁边等你。":@"好，咱们先放松下筋骨。";
 }
 if([now[@"notes"] count]>[before[@"notes"] count]){
  NSDictionary *n=[now[@"notes"] firstObject];
  return @{@"Q1":@"这个反例可以帮你看清结论的边界。",@"Q2":@"换个角度看问题，哪怕还没定论，也有收获。",@"Q3":@"这一步让判断更有依据。",@"Q4":@"修正原来的说法也很棒。",@"R1":@"这个问题有着落啦。以后再卡住，就用它来夯实信心。",@"R2":@"告一段落！要不要跟我一起伸个懒腰？",@"R3":@"值得纪念！举爪，跟你击个掌！",@"G1":@"知道什么时候该停下来，是好好照顾自己的第一步。",@"G2":@"集思广益，超棒的。",@"G3":@"来吧，给你占了位置。"}[n[@"code"]];
 }
 if([now[@"next_step"] length]&&![now[@"next_step"] isEqual:before[@"next_step"]])return @"书签夹好了。下次回来，不用从头想起。";
 return nil;
}

// Only an explicit request may show text from a current research note.
static NSString *DajuMemory(NSDictionary *s,NSUInteger index){
 NSMutableArray *notes=NSMutableArray.array;
 for(NSDictionary *n in s[@"notes"]){
  if([n[@"status"] isEqual:@"valid"]&&([n[@"kind"] isEqual:@"Q"]||[n[@"kind"] isEqual:@"R"]))[notes addObject:n];
 }
 if(notes.count){
  NSDictionary *n=notes[index%notes.count];
  NSDateFormatter *fmt=NSDateFormatter.new;fmt.dateFormat=@"yyyy 年 M 月 d 日";
  NSString *date=[fmt stringFromDate:[NSDate dateWithTimeIntervalSince1970:[n[@"created_s"] doubleValue]]];
  NSString *fact=[[n[@"fact"] componentsSeparatedByCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet] componentsJoinedByString:@" "];
  if(fact.length>46)fact=[[fact substringWithRange:[fact rangeOfComposedCharacterSequencesForRange:NSMakeRange(0,45)]] stringByAppendingString:@"…"];
  return [NSString stringWithFormat:@"%@ 的题记\n「%@」",date,fact];
 }
 NSInteger total=[s[@"seconds"] integerValue];
 if(total>0)return [NSString stringWithFormat:@"你已经确认了 %@ 的投入。今天卡在这里，也不会抹掉之前走过的路。",DajuDuration(total)];
 return @"还没有可回看的研究题记。没关系，今天可以先从一个小问题开始。";
}
