/* Short, teacher-authored method checks. The same idea works across all four forms.
   No private question, answer key, or full solution is needed by the tutor. */
(function(root){
'use strict';
const lessons=[];
function teach(n,hint,right,trap,why,example){
 lessons[n-1]={hint,right,trap,why,example};
}
teach(1,'Look at the two fractions being subtracted. What might appear if you give them a common denominator?',
 'Multiply by the missing factor on top and bottom','Subtract the two denominators',
 'Equivalent fractions keep their value. After subtracting, look for the same difference of squares elsewhere.',
 'For 5/3 − 3/5, the common denominator is 15. That makes (25 − 9)/15. Dividing (25 − 9) by that fraction leaves 15. Which part cancelled?');
teach(2,'Make a rectangle by choosing its left and right edges first. Include the outside borders.',
 'Choose two vertical lines and two horizontal lines','Multiply the rows by the columns',
 'Rows times columns counts only single cells. Any pair of vertical lines can go with any pair of horizontal lines, including far-apart ones.',
 'On a 2 by 2 grid, three vertical lines give three pairs: left–middle, middle–right and left–right. There are also three horizontal pairs. That gives 3 × 3 = 9 rectangles.');
teach(3,'Pretend every item is the cheaper kind. Find the cost of that imaginary collection in cents.',
 'Divide the extra cost by the price difference','Divide the extra cost by the higher price',
 'An exchange removes a cheaper item as well as adding a dearer one. You gain only the difference. Check which kind you were asked for.',
 'Four tickets costing 10¢ or 30¢ each total 60¢. Four cheap ones cost 40¢. The 20¢ gap pays for one upgrade, leaving three cheap tickets.');
teach(4,'The sum of the three primes is itself prime. What happens if one of the three is even?',
 'Use three different odd primes','Begin with 2 and any two odd primes',
 'Two odd numbers and 2 add to an even number greater than 2. Test small odd triples and check that their sum really is prime before multiplying.',
 'Try 5, 7 and 13: their sum is 25, which has factor 5. That triple fails even though every number you started with is prime. Change one prime and check the sum again.');
teach(5,'Draw the two endpoints, the halfway mark and the meeting point. Both travellers have used the same amount of time.',
 'Double the offset to find the difference in distances','Use the offset as the difference in distances',
 'One stops short of halfway by the offset. The other goes that far beyond it. Match the whole gap to the difference in ratio parts.',
 'At speeds 3 : 5, imagine a meeting 6 m from halfway. The distance gap is 12 m, equal to two parts. One part is 6 m; eight parts give 48 m.');
teach(6,'Start with the smallest possible hundreds digit. Try the tens and units in order, skipping used digits.',
 'Subtract each candidate and inspect every digit','Check only that the numbers add up',
 'A correct total can hide a repeated digit. Reject a candidate if the other number has fewer than three digits or if any digit is used twice.',
 'For total 753, trying 102 leaves 651. Both contain 1, so reject it. The next candidate, 103, leaves 650. Both contain 0. Keep going in order.');
teach(7,'Add all the ratio parts first. If the total were shared equally, how many parts would each person have?',
 'Compare the equal share with the named share','Compare the largest and smallest shares',
 'The stated gain or loss belongs to the named person. Divide that change by the number of parts gained or lost, then rebuild the whole.',
 'For 1 : 3 : 8, an equal share is 4 parts. The middle share gains 1 part. If the gain is 6, there are 12 × 6 items in all.');
teach(8,'Find the side lengths first. A rectangle in the ratio r : s can be tiled by r × s equal squares.',
 'Subtract all the unshaded triangles from the combined area','Treat the sloping edge as the triangle’s height',
 'A height must be perpendicular to its base. The leftover corner triangles have horizontal and vertical legs. Use half the product of those legs.',
 'An 8 : 6 rectangle of area 48 can be seen as 4 by 3 squares of area 4 each. Each tile has side 2. If you cut away a corner with legs 2 and 6, it removes 6 square units.');
teach(9,'Make a table for both workers over the same number of minutes.',
 'Subtract the known worker’s output from the team’s','Subtract the two times',
 'The workers are active at the same time. Compare how much they make in that time, then scale the second worker’s time to the target.',
 'Together they make 18 in 30 minutes. One makes 4 in 10 minutes, or 12 in 30. The other makes 6 in 30 minutes and needs 60 minutes to make 12.');
teach(10,'Change both averages back to totals. Write the size of each group next to its average.',
 'Subtract the two totals to get the pair’s sum','Subtract the two averages to get the pair’s sum',
 'The groups have different sizes. Once you have the two missing scores together, take away their difference before splitting equally.',
 'Two scores total 84 and differ by 6. Give each (84 − 6) ÷ 2 = 39 first. Then return the 6 to the higher score.');
teach(11,'Put the two group rates and the combined rate on one number line. Use the same outcome for all three, such as the damaged percentage.',
 'Balance how far each group is from the combined rate','Average the two percentages directly',
 'The group further from the combined rate must be smaller. Multiply each group size by its distance from that combined rate. The products must match.',
 'If two groups have 10% and 4% damaged, and together 6%, their gaps are 4 and 2 percentage points. The 4% group must have twice as many items to balance the gaps.');
teach(12,'Split a two-digit number into tens and ones. Reverse the digits and line up the columns.',
 'Each digit contributes once as tens and once as ones','Reversing the digits always makes the sum a palindrome',
 'Before carrying, both columns have the same digit sum. Check what happens just as that sum reaches two digits. Then obey the lower bound.',
 'For 34 + 43 the digit sum is 7, so both columns show 7. For 58 + 85 there is a carry, giving 143. Find the first carry that breaks the pattern.');
teach(13,'Draw a line from A to O. Name the two little areas on either side of it. Which neighbouring triangles share a height?',
 'Use the base ratio when the height is shared','Use the square of the base ratio',
 'The triangle area formula has just one base factor. Express the two large corner triangles in terms of your two small areas and match their known areas.',
 'Suppose the two small areas are u and v. If u + 2v = 13 and 3u + v = 19, double the second and subtract the first. That leaves 5u = 25, so u = 5 and v = 4. Now draw your own pair of equations.');
teach(14,'Draw the runners in order. Label each gap and how long it takes to close.',
 'Add both closing speeds','Add both catch-up times',
 'The two gaps shrink at the same time. Divide each starting gap by its catch-up time. Add the two rates to get the rear runner’s gain on the leader.',
 'Suppose the middle runner gains 4 m each minute on the leader, and the last gains 6 m each minute on the middle. The last gains 10 m each minute on the leader. A 70 m gap takes 7 minutes.');
teach(15,'Imagine walking along the star. Keep following the same straight line at a crossing and turn only at a tip.',
 'Subtract the complete turns from the total of the straight angles','Use the angle formula for an ordinary polygon',
 'At each tip, your change of direction and the tip angle add to 180°. Count how many times the star winds around the centre before you reach the start again.',
 'A five-point star made by skipping one vertex winds twice. Its five tips add to 5 × 180° − 2 × 360° = 180°. Count the tips and turns in your drawing.');
teach(16,'Draw a longer bar and a shorter bar. Their total and their difference are both given in ratio parts.',
 'Halve the sum minus the gap to get the smaller bar','Use the given ratio as the ratio of the two numbers',
 'Removing the gap leaves two copies of the shorter bar. Find both bar lengths in parts. The product contains the value of one part twice.',
 'If the sum is 7 parts and the gap is 3, the bars are 5 and 2 parts. For product 40, one part squared is 40 ÷ (5 × 2) = 4. So one part is 2.');
teach(17,'Draw a horizontal and a vertical line through the centre of the smaller square.',
 'Use the overlap as a common area unit','Use the area ratio directly as the side ratio',
 'The overlap is one quarter of the smaller square. Express the two areas using this patch, then find the side lengths by taking square roots.',
 'If two squares cover 25 and 9 equal square tiles, their side lengths are 5 and 3 tile widths. Always simplify the side ratio before adding its parts.');
teach(18,'List the times each traveller is back at the starting point. Include the rest interval for the person who stops.',
 'Use travel plus rest for the full repeat cycle','Add a rest to both travellers’ laps',
 'List one traveller’s return instants and the other’s arrival-to-departure windows. Check the earliest overlap, including during a rest. Convert seconds to minutes last.',
 'A runner takes 50 seconds and rests for 10. The first windows are 50–60 and 110–120 seconds. A second runner returns every 55 seconds, so they meet at 55 seconds, before both cycles repeat.');
teach(19,'Cross out four complete weeks. Each weekday has now appeared exactly four times.',
 'Put the extra days in calendar order, wrapping after Sunday','Assume the extra days always begin on Monday',
 'A month has at most three days beyond four complete weeks. If three weekdays occur five times, they are exactly the last three days.',
 'If Friday, Saturday and Sunday each occur five times, the month begins on Friday and ends on Sunday. Use the day code requested in your question.');
teach(20,'Imagine sorting each person into just one box. Look for a group that includes everyone who passed one subject, and a second group that explicitly failed it.',
 'Remove the two non-overlapping groups from the total','Subtract every subject count from the total',
 'Those two groups cover everyone passing either of the other subjects. Nobody belongs to both groups. Everyone left must have passed the requested subject only.',
 'Out of 40 children, 17 sing and 9 dance but do not sing. That covers 26 children. The other 14 do neither. A total for a third activity could overlap both groups.');
teach(21,'Mark equal sides on the three matching triangles in the top-left group. Call their side a and the tiny side t.',
 'Write two expressions for the side of a lower-right triangle','Add all nine triangle perimeters',
 'The big triangle below the top-left group has side 2a. Follow its sloping edge and remove t. Then measure that same length across the top of the lower-right pair using the tiny triangle and its neighbour.',
 'A shared side can be counted along two paths. If one path gives 3u − 2 and the other gives u + 8, then 2u = 10 and u = 5. Make your two paths agree before adding only the outside edges.');
teach(22,'Pair the first and last terms, then the second and next-to-last. Compare each pair with the middle term.',
 'Use twice the mean for each end pair','Find the step size first',
 'Every step up at one end is cancelled by a step down at the other. The mean is the centre value, even if you do not know the step.',
 'In 4, 7, 10, 13, 16 the mean is 10. Both end pairs total 20. Find your mean from the total and the number of terms.');
teach(23,'Imagine painting the solid after the holes are cut. Split the paint into outside faces and newly exposed inside walls.',
 'Count four walls for each opening','Count six exposed faces for every cube removed',
 'Every outside face loses a square. Each arm of the removed shape leaves four small walls. Its two ends open into empty space. The central cube has no solid neighbour.',
 'A square tunnel of width 2 and depth 3 has four side walls, each 2 × 3. Its walls add 24 square units. Draw where each tunnel stops before counting.');
teach(24,'Write the remainder after each doubling, starting with term 1. Stop as soon as a previous remainder repeats.',
 'Locate both positions in the repeating block','Divide each position by the number you are taking remainders by',
 'Use the length of the repeating block for positions. A position exactly divisible by that length belongs at the end of the block. Add the two remainders and reduce again if needed.',
 'Doubling 1 and taking remainders on division by 7 gives 1, 2, 4, then 1 again. Term 6 ends a block, so it has remainder 4. Term 7 starts the next block.');
teach(25,'Make two rows, one per group, and two columns, one per outcome. Use a different unit size for each row.',
 'Scale the rows so their column totals fit the overall ratio','Add the two given ratios part by part',
 'One part in the first group may not equal one in the second. Call them a and b. Multiply across the overall ratio to find how a and b compare.',
 'Suppose two rows are 1 : 2 and 3 : 1, and the overall ratio is 1 : 1. Then a + 3b = 2a + b, so a = 2b. The first column is in the ratio 2 : 3.');
teach(26,'Start at the end. Convert the final percentage to a ratio and write both final amounts in parts.',
 'Undo any delivery before undoing the sale','Undo the sale first and then subtract the delivery',
 'Reverse the events in reverse order. Subtract the added stock from the right group. Divide each remainder by its fraction kept, then match the starting total.',
 'If 40% was sold and 6 more arrived, a final 36 means 30 before delivery. That 30 was 60% of the original, so the original stock was 50.');
teach(27,'Compare how much each packet buys per dollar. Use the best rate to set an upper limit.',
 'Check whether a whole-packet combination can reach the limit','Always buy as many large packets as possible',
 'The cheapest rate can leave unusable change. Try trading a large packet for smaller ones. If you hit the whole-number upper limit you can stop.',
 'With $12, a 7-litre pack costs $8 and a 5-litre pack costs $6. The bigger pack is cheaper per litre but two small packs buy 10 litres instead of 7.');
teach(28,'Draw the missing diagonal from the lower middle point to the upper left point. Now look for triangles with the same base and equal heights.',
 'Subtract the common triangle from two equal areas','Assume the crossing is the midpoint of both lines',
 'Parallel lines give equal perpendicular heights. First compare the two triangles above the same lower-right base. Remove the part they share, then compare the remaining areas using the other pair of parallel lines.',
 'If two triangles both cover 24 cm² and share a piece of 7 cm², their two leftover pieces are equal: 17 cm² each. They need not have the same shape.');
teach(29,'Draw lines one at a time. Count how many pieces each new line is cut into by the earlier lines.',
 'Add one region per new line segment, including the two ends','Add one region per intersection',
 'A new line crossing k distinct points is cut into k + 1 pieces. For the maximum, avoid triple crossings and remove exactly the intersections lost to parallel pairs.',
 'Two parallel lines make three regions. A third line crossing both is cut into three pieces, so the new total is six regions.');
teach(30,'Ignore the torn edge. Compare the gaps between the bar tops, not the visible lengths.',
 'Use the fact that the first and last average to the mean','Take the torn edge as zero',
 'The four shares total 100%. With equal steps, the outer pair and inner pair have the same sum. Find the missing extreme from that sum.',
 'Four equally spaced counts 7, 10, 13 and 16 have matching pair sums: 7 + 16 = 10 + 13. Cutting the bottoms off does not change the gaps.');
teach(31,'View the top two rectangles as one strip. Its area is prime and its width is the sum of two positive whole numbers.',
 'The top strip has height 1','The top strip has width 1',
 'The only factors of the top area are 1 and itself. To maximise the square, try the narrowest right strip first. Its width and height must multiply to the stated area.',
 'Suppose the total width is 11, the top height is 1 and the right area is 20. Width 1 gives height 11, which fails. Width 2 leaves a square of side 9 and gives 2 × 10 = 20.');
teach(32,'Both factors exceed 1, so each is smaller than the target. Clear the fractions by multiplying by both denominators and the target denominator.',
 'Rearrange into a product of two differences','Set the two denominators equal immediately',
 'Look for xy − a(x + y) = b. Add a² on both sides to make (x − a)(y − a). The closest positive factor pair gives the smallest sum and therefore the smallest product xy.',
 'For xy − 3x − 3y = 9, add 9 to get (x − 3)(y − 3) = 18. The closest factors are 3 and 6. Add 3 back to each: x = 6 and y = 9.');
teach(33,'Use cents. List possible numbers of dearer items, remembering both kinds were bought and one kind was more numerous.',
 'Remove each extra charge and test for exact division','Round the average price to a whole cent',
 'After you remove the surcharge for every dearer item, all items cost the same. The remaining total must divide evenly by the number of items.',
 'For 5 items costing 58¢, with 4 of them 2¢ dearer, remove 4 × 2¢. The remaining 50¢ means 10¢ each. The dearer ones are 12¢ each.');
teach(34,'Put a divider immediately before every 1. Write the length of each block underneath it.',
 'Count the ones, then subtract from all the digits','Count only the complete blocks',
 'The first n blocks have n(n + 1) ÷ 2 digits. If even one digit of the next block fits, you must count its leading 1.',
 'The first four blocks have 1 + 2 + 3 + 4 = 10 digits. In the first 12 digits there is also the start of block five. So there are five ones and seven zeros.');
teach(35,'The longest list of dry periods gives a lower bound on the number of days. Test that number first.',
 'Work out how many wet evenings are still needed','Assume all wet periods must be on different days',
 'Subtract dry mornings and afternoons from your proposed day count separately. Subtract the wet counts from the total rain count. The remaining evenings must be between zero and the number of days.',
 'For 5 dry mornings, 6 dry afternoons and 9 wet periods, try 6 days. That needs 8 wet evenings, impossible. Try 7 days: 2 wet mornings, 1 wet afternoon and 6 wet evenings fit.');
root.MochiNMOSGuide=lessons;
if(typeof module!=='undefined'&&module.exports)module.exports=lessons;
})(typeof window!=='undefined'?window:globalThis);
